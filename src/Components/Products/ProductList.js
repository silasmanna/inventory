import React, { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  deleteDoc,
  doc,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "../../firebase";
import EditProduct from "./EditProduct";
import { canUser } from "../utils/permissions";
import { logActivity } from "../utils/logActivity";
import Barcode from "react-barcode"; // ⬅️ Required Barcode component

const ProductList = ({ darkMode, user }) => {
  const [products, setProducts] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [sortOption, setSortOption] = useState("latest");
  const [latestProductId, setLatestProductId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  // Fetch products from Firestore
  useEffect(() => {
    const q = query(collection(db, "products"), orderBy("timestamp", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const productList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setProducts(productList);
      if (productList.length > 0) setLatestProductId(productList[0].id);
    });
    return () => unsubscribe();
  }, []);

  const confirmDelete = async () => {
    if (deleteId && canUser(user, "canDelete")) {
      try {
        const productToDelete = products.find((p) => p.id === deleteId);

        await deleteDoc(doc(db, "products", deleteId));

        await logActivity(user, "Deleted product", {
          name: productToDelete?.name,
          category: productToDelete?.category,
          price: productToDelete?.price,
          quantity: productToDelete?.quantity,
        });

        if (selectedId === deleteId) setSelectedId(null);
        setDeleteId(null);
      } catch (error) {
        console.error("Error deleting product:", error);
      }
    }
  };

  // ⭐️ NEW: Barcode Print Handler
  const handleBarcodePrint = (productName, barcodeId) => {
    // 1. Get the rendered SVG element using its unique ID
    const currentBarcodeSvg = document.getElementById(`barcode-${barcodeId}`);
    if (!currentBarcodeSvg) {
      alert("Error: Barcode element not found for printing.");
      return;
    }

    // 2. Clone the SVG element to inject into the popup
    const clonedSvg = currentBarcodeSvg.cloneNode(true);

    // 3. Open a new window for printing
    let printWindow = window.open("", "PRINT", "height=400,width=400");

    if (printWindow && printWindow.document) {
      printWindow.document.open();
      printWindow.document.write(`
        <html>
          <head>
            <title>Barcode: ${productName}</title>
            <style>
              body {
                font-family: 'Arial', sans-serif;
                padding: 10px;
                display: flex;
                flex-direction: column;
                justify-content: center;
                align-items: center;
                text-align: center;
              }
              .barcode-container {
                padding: 10px;
                border: 1px solid #000;
                display: inline-block;
                width: 90%;
                max-width: 350px;
              }
              h3 { margin-bottom: 5px; font-size: 1em; }
              p { font-size: 0.9em; margin: 0; }
              svg { display: block; margin: 0 auto; }
              @media print {
                .barcode-container { border: none; }
              }
            </style>
          </head>
          <body>
            <div class="barcode-container">
              <h3>${productName}</h3>
              <div id="svg-placeholder"></div>
              <p>${barcodeId}</p>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();

      // 4. Inject the cloned SVG into the placeholder
      setTimeout(() => {
        const popupSvgContainer =
          printWindow.document.getElementById("svg-placeholder");
        if (popupSvgContainer) {
          // Replace the placeholder div with the actual barcode SVG
          popupSvgContainer.appendChild(clonedSvg);
        }

        // 5. Trigger the print dialogue
        printWindow.focus();
        printWindow.print();
      }, 300); // Small delay to ensure the DOM is ready
    } else {
      alert("Could not open print window. Please check if popups are blocked.");
    }
  };

  // Filtered and sorted products
  const filteredProducts = products
    .filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const matchesCategory = filterCategory
        ? product.category === filterCategory
        : true;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortOption) {
        case "a-z":
          return a.name.localeCompare(b.name);
        case "z-a":
          return b.name.localeCompare(a.name);
        case "price-low-high":
          return a.price - b.price;
        case "price-high-low":
          return b.price - a.price;
        case "quantity-low-high":
          return a.quantity - b.quantity;
        case "quantity-high-low":
          return b.quantity - a.quantity;
        case "latest":
        default:
          return b.timestamp?.seconds - a.timestamp?.seconds;
      }
    });

  const productToDelete = products.find((p) => p.id === deleteId);

  return (
    <div className="container">
      <h2>Product List</h2>

      <div className="filters">
        <input
          type="text"
          placeholder="Search product..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <select
          onChange={(e) => setFilterCategory(e.target.value)}
          value={filterCategory}
          className="category-select"
        >
          <option value="">All Categories</option>
          {[...new Set(products.map((p) => p.category))].map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <select
          onChange={(e) => setSortOption(e.target.value)}
          value={sortOption}
          className="sort-select"
        >
          <option value="latest">Latest</option>
          <option value="a-z">Name A-Z</option>
          <option value="z-a">Name Z-A</option>
          <option value="price-low-high">Price Low-High</option>
          <option value="price-high-low">Price High-Low</option>
          <option value="quantity-low-high">Quantity Low-High</option>
          <option value="quantity-high-low">Quantity High-Low</option>
        </select>
      </div>

      {filteredProducts.length === 0 ? (
        <p className="no-products">No matching products.</p>
      ) : (
        filteredProducts.map((product) => (
          <div key={product.id} className="product-card">
            <div className="product-info">
              {/* Barcode Display - NOW CLICKABLE */}
              {product.barcodeId && (
                <div
                  className="product-barcode"
                  // ⭐️ Click handler calls the print function
                  onClick={() =>
                    handleBarcodePrint(product.name, product.barcodeId)
                  }
                  style={{ cursor: "pointer", maxWidth: "200px" }}
                  title="Click to Print Barcode"
                >
                  <Barcode
                    // ⭐️ Unique ID for DOM retrieval during printing
                    id={`barcode-${product.barcodeId}`}
                    value={String(product.barcodeId)}
                    width={1}
                    height={40}
                    fontSize={0} // Hide the number beneath the code here
                    margin={0}
                    displayValue={false}
                  />
                  <p style={{ margin: "5px 0 0 0", fontSize: "0.8em" }}>
                    ID: {product.barcodeId}
                  </p>
                </div>
              )}
              {/* End Barcode Display */}

              <div className="product-details">
                <strong>{product.name}</strong> — {product.category} — ₦
                {product.price} — Qty: {product.quantity}
                {product.id === latestProductId && (
                  <span className="badge-new">New</span>
                )}
                {product.quantity < 5 && (
                  <span className="badge-low-stock">Low Stock</span>
                )}
              </div>

              {/* Action Buttons with Role Checks */}
              <div className="action-buttons">
                {canUser(user, "canDelete") && (
                  <button
                    onClick={() => setDeleteId(product.id)}
                    className="btn btn-delete"
                  >
                    Delete
                  </button>
                )}
                {canUser(user, "canEdit") && (
                  <button
                    onClick={() =>
                      setSelectedId(
                        selectedId === product.id ? null : product.id
                      )
                    }
                    className="btn btn-edit"
                  >
                    {selectedId === product.id ? "Close Edit" : "Edit"}
                  </button>
                )}
              </div>
            </div>

            {/* Inline Edit visible only if user canEdit */}
            {selectedId === product.id && canUser(user, "canEdit") && (
              <div className="inline-edit">
                <EditProduct
                  productId={product.id}
                  onClose={() => setSelectedId(null)}
                  darkMode={darkMode}
                  user={user}
                />
              </div>
            )}
          </div>
        ))
      )}

      {/* Delete Confirmation Modal */}
      {deleteId && productToDelete && canUser(user, "canDelete") && (
        <div className="modal-overlay">
          <div className="modal-content">
            <p>
              Are you sure you want to delete this product?
              <br />
              <strong>{productToDelete.name}</strong> —{" "}
              {productToDelete.category} — ₦{productToDelete.price} — Qty:{" "}
              {productToDelete.quantity}
            </p>
            <div className="modal-buttons">
              <button onClick={confirmDelete} className="btn-delete">
                Delete
              </button>
              <button onClick={() => setDeleteId(null)} className="btn-cancel">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductList;
