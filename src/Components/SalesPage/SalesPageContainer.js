import React, { useEffect, useState, useMemo, useRef } from "react";
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  addDoc,
  serverTimestamp,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { db } from "../../firebase";
import SalesPageView from "./SalesPageView";
import {
  calculateSubtotal,
  calculateTotal,
  printReceipt,
} from "./SalesPageUtils";

const VAT_RATE = 0.075; // Centralized tax rate

const SalesPageContainer = ({ user, darkMode }) => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  // MANUAL CHECKOUT STATE
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [taxRate] = useState(VAT_RATE);

  // BARCODE SCANNING STATE
  const [barcodeInput, setBarcodeInput] = useState("");
  const barcodeRef = useRef(null);
  const [scanMessage, setScanMessage] = useState(null);

  // 1. Data Fetching (Products)
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "products"), (snapshot) => {
      const productList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setProducts(productList);
    });
    return () => unsubscribe();
  }, []);

  // Keep the barcode input focused for continuous scanning
  useEffect(() => {
    if (barcodeRef.current) {
      barcodeRef.current.focus();
    }
  }, []);

  // Refocus handler for blur event
  const handleRefocus = () => {
    if (barcodeRef.current) {
      barcodeRef.current.focus();
    }
  };

  // 2. Memoized Filtering (For Manual Backup)
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
      .filter((p) => (filterCategory ? p.category === filterCategory : true));
  }, [products, searchTerm, filterCategory]);

  const selectedProduct = products.find((p) => p.id === selectedProductId);

  // 3. Core Cart Handler (Unified Function for Manual, Text Input, and Camera Scan)
  const handleAddToCartLogic = (product, quantityToAdd) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);

      const fullProduct = products.find((p) => p.id === product.id);
      if (!fullProduct) return prev;

      const currentCartQty = existing ? existing.quantity : 0;

      if (currentCartQty + quantityToAdd <= fullProduct.quantity) {
        if (existing) {
          return prev.map((item) =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + quantityToAdd }
              : item
          );
        } else {
          return [...prev, { ...fullProduct, quantity: quantityToAdd }];
        }
      } else {
        setScanMessage({
          type: "error",
          text: `Not enough stock for ${product.name}. Max left: ${
            fullProduct.quantity - currentCartQty
          }`,
        });
        return prev;
      }
    });
    setSelectedQuantity(1);
  };

  // 3.1 Manual Add to Cart (Existing Logic)
  const addToCart = () => {
    if (!selectedProduct) return;
    handleAddToCartLogic(selectedProduct, selectedQuantity);
  };

  // 3.2 Barcode Lookup Function (Searches Firestore by barcodeId field)
  const lookupProductByBarcode = async (barcodeId) => {
    try {
      const productsRef = collection(db, "products");
      const q = query(productsRef, where("barcodeId", "==", barcodeId));
      const snapshot = await getDocs(q);

      // DEBUG LOG: Check if any documents were found in Firestore
      console.log(
        "Firestore lookup result count:",
        snapshot.empty ? 0 : snapshot.docs.length
      );

      if (snapshot.empty) {
        setScanMessage({
          type: "error",
          text: `Error: Product ID ${barcodeId} not found.`,
        });
        return null;
      }

      const productDoc = snapshot.docs[0];
      const productData = { id: productDoc.id, ...productDoc.data() };

      // DEBUG LOG: Log the name of the product found
      console.log("Product found:", productData.name);

      return productData;
    } catch (error) {
      setScanMessage({ type: "error", text: "Error looking up product." });
      console.error("Error looking up product by barcode:", error);
      return null;
    }
  };

  // 3.3 Handle Scan Submission (Triggered by Text Input ENTER or Camera Snapshot)
  const handleBarcodeScan = async (e) => {
    e.preventDefault();
    setScanMessage(null);

    // Aggressively clean up whitespace for robust scanning
    const scannedId = barcodeInput.trim().replace(/\s/g, "");

    // DEBUG LOG: Log the raw ID received from the scan
    console.log("Attempting to scan/lookup ID:", scannedId);

    if (!scannedId) {
      setBarcodeInput("");
      return;
    }

    const product = await lookupProductByBarcode(scannedId);

    if (product) {
      handleAddToCartLogic(product, 1); // Add 1 quantity on scan
      setScanMessage({ type: "success", text: `Added: ${product.name}` });
    }

    setBarcodeInput("");
  };

  // 4. Other Cart Handlers (Standard)
  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  };

  const changeCartQuantity = (productId, qty) => {
    setCart((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, quantity: qty } : item
      )
    );
  };

  // 5. Checkout Logic (Standard)
  const handleCheckout = async ({ subtotal, tax, total }) => {
    if (cart.length === 0) return alert("Cart is empty");

    try {
      // Update stock and Log activity (unchanged logic)
      for (let item of cart) {
        const productRef = doc(db, "products", item.id);
        const productData = products.find((p) => p.id === item.id);
        const newQty = productData.quantity - item.quantity;
        if (newQty < 0) {
          alert(`Not enough stock for ${item.name}`);
          return;
        }
        await updateDoc(productRef, { quantity: newQty });
      }

      await addDoc(collection(db, "activityLogs"), {
        user: user?.name || user?.username || "Unknown",
        role: user?.role || "employee",
        action: "Sales Transaction",
        details: {
          items: cart.map((i) => ({
            name: i.name,
            category: i.category || "N/A",
            quantity: i.quantity,
            price: i.price,
          })),
          subtotal,
          tax,
          total,
        },
        timestamp: serverTimestamp(),
      });

      printReceipt(cart, subtotal, tax, total, user);

      setCart([]);
      setSelectedProductId("");
    } catch (error) {
      console.error("Checkout failed:", error);
      alert("Checkout failed. Check console for details.");
    }
  };

  // 6. Render the View
  return (
    <SalesPageView
      darkMode={darkMode}
      // PROPS for Scanning - Ensure setScanMessage is passed down!
      barcodeRef={barcodeRef}
      barcodeInput={barcodeInput}
      setBarcodeInput={setBarcodeInput}
      handleBarcodeScan={handleBarcodeScan}
      scanMessage={scanMessage}
      handleRefocus={handleRefocus}
      setScanMessage={setScanMessage} // ⬅️ CRITICAL FIX LINE
      // PROPS for Manual Backup and General Sales
      products={products}
      filteredProducts={filteredProducts}
      searchTerm={searchTerm}
      setSearchTerm={setSearchTerm}
      filterCategory={filterCategory}
      setFilterCategory={setFilterCategory}
      selectedProductId={selectedProductId}
      setSelectedProductId={setSelectedProductId}
      selectedProduct={selectedProduct}
      selectedQuantity={selectedQuantity}
      setSelectedQuantity={setSelectedQuantity}
      addToCart={addToCart}
      cart={cart}
      removeFromCart={removeFromCart}
      changeCartQuantity={changeCartQuantity}
      calculateSubtotal={calculateSubtotal}
      calculateTotal={calculateTotal}
      taxRate={taxRate}
      handleCheckout={handleCheckout}
    />
  );
};

export default SalesPageContainer;
