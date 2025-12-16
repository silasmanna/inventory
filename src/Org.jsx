// // // // // // // // import React, { useState } from "react";
// // // // // // // // import { createUserWithEmailAndPassword } from "firebase/auth";
// // // // // // // // import { doc, setDoc } from "firebase/firestore";
// // // // // // // // import { auth, db } from "../firebase";

// // // // // // // // const Signup = ({ setUser }) => {
// // // // // // // //   const [email, setEmail] = useState("");
// // // // // // // //   const [password, setPassword] = useState("");
// // // // // // // //   const [username, setUsername] = useState("");
// // // // // // // //   const [organizationName, setOrganizationName] = useState("");
// // // // // // // //   const [error, setError] = useState(null);

// // // // // // // //   const handleSignup = async (e) => {
// // // // // // // //     e.preventDefault();
// // // // // // // //     setError(null);
// // // // // // // //     try {
// // // // // // // //       const userCredential = await createUserWithEmailAndPassword(
// // // // // // // //         auth,
// // // // // // // //         email,
// // // // // // // //         password
// // // // // // // //       );
// // // // // // // //       const uid = userCredential.user.uid;

// // // // // // // //       // CRITICAL: The creator's UID is the unique ID for the new organization
// // // // // // // //       const newTenantId = uid;

// // // // // // // //       // 1. Create the root document for the organization's private data
// // // // // // // //       // Path: /tenants/{newTenantId}
// // // // // // // //       await setDoc(doc(db, "tenants", newTenantId), {
// // // // // // // //         tenantName: organizationName,
// // // // // // // //         ownerId: uid,
// // // // // // // //         created: new Date(),
// // // // // // // //       });

// // // // // // // //       // 2. Add user profile to the global '/users' collection
// // // // // // // //       // Path: /users/{uid}
// // // // // // // //       const newUserProfile = {
// // // // // // // //         username: username,
// // // // // // // //         email: email,
// // // // // // // //         role: "admin", // Initial user is the organization admin
// // // // // // // //         tenantId: newTenantId, // CRITICAL: Link this user to the new organization
// // // // // // // //         createdAt: new Date(),
// // // // // // // //       };
// // // // // // // //       await setDoc(doc(db, "users", uid), newUserProfile);

// // // // // // // //       // 3. Set the user state for immediate session use
// // // // // // // //       const userWithTenantId = {
// // // // // // // //         ...newUserProfile,
// // // // // // // //         id: uid,
// // // // // // // //       };
// // // // // // // //       setUser(userWithTenantId);
// // // // // // // //     } catch (err) {
// // // // // // // //       console.error("Signup failed:", err);
// // // // // // // //       setError(
// // // // // // // //         "Sign up failed. Email may already be in use or password is weak."
// // // // // // // //       );
// // // // // // // //     }
// // // // // // // //   };

// // // // // // // //   return (
// // // // // // // //     <div className="signup-container">
// // // // // // // //       <h2>New Organization Setup</h2>
// // // // // // // //       <form onSubmit={handleSignup}>
// // // // // // // //         <input
// // // // // // // //           type="text"
// // // // // // // //           placeholder="Organization Name"
// // // // // // // //           value={organizationName}
// // // // // // // //           onChange={(e) => setOrganizationName(e.target.value)}
// // // // // // // //           required
// // // // // // // //         />
// // // // // // // //         <input
// // // // // // // //           type="text"
// // // // // // // //           placeholder="Admin Username"
// // // // // // // //           value={username}
// // // // // // // //           onChange={(e) => setUsername(e.target.value)}
// // // // // // // //           required
// // // // // // // //         />
// // // // // // // //         <input
// // // // // // // //           type="email"
// // // // // // // //           placeholder="Admin Email"
// // // // // // // //           value={email}
// // // // // // // //           onChange={(e) => setEmail(e.target.value)}
// // // // // // // //           required
// // // // // // // //         />
// // // // // // // //         <input
// // // // // // // //           type="password"
// // // // // // // //           placeholder="Password (min 6 characters)"
// // // // // // // //           value={password}
// // // // // // // //           onChange={(e) => setPassword(e.target.value)}
// // // // // // // //           required
// // // // // // // //         />
// // // // // // // //         <button type="submit">Create Organization</button>
// // // // // // // //       </form>
// // // // // // // //       {error && <p className="error">{error}</p>}
// // // // // // // //     </div>
// // // // // // // //   );
// // // // // // // // };

// // // // // // // // export default Signup;

// // // // // // // import React, { useEffect, useState, useMemo } from "react";
// // // // // // // import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
// // // // // // // import { db } from "../../firebase";
// // // // // // // import ActivityLogView from "./ActivityLogView";
// // // // // // // import { getColor, renderValue, handlePrint } from "./ActivityLogHelpers";

// // // // // // // const ActivityLogContainer = ({ user }) => {
// // // // // // //   const [logs, setLogs] = useState([]);
// // // // // // //   const [expandedLog, setExpandedLog] = useState(null);
// // // // // // //   const [searchTerm, setSearchTerm] = useState("");
// // // // // // //   const [sortOption, setSortOption] = useState("latest");
// // // // // // //   const [filterRole, setFilterRole] = useState("");
// // // // // // //   const [loading, setLoading] = useState(true);

// // // // // // //   // DATA FETCHING (EFFECT)
// // // // // // //   useEffect(() => {
// // // // // // //     // CRITICAL: Check for user and tenantId
// // // // // // //     if (!user || !user.tenantId || user.role !== "admin") {
// // // // // // //       setLoading(false);
// // // // // // //       return;
// // // // // // //     }

// // // // // // //     // 1. Define the tenant-specific collection path: /tenants/{tenantId}/activityLogs
// // // // // // //     const activityLogsCollectionRef = collection(
// // // // // // //       db,
// // // // // // //       "tenants",
// // // // // // //       user.tenantId,
// // // // // // //       "activityLogs"
// // // // // // //     );

// // // // // // //     // 2. Set up the query on the correct path
// // // // // // //     const q = query(activityLogsCollectionRef, orderBy("timestamp", "desc"));

// // // // // // //     const unsubscribe = onSnapshot(
// // // // // // //       q,
// // // // // // //       (snapshot) => {
// // // // // // //         const logList = snapshot.docs.map((doc) => ({
// // // // // // //           id: doc.id,
// // // // // // //           ...doc.data(),
// // // // // // //         }));
// // // // // // //         setLogs(logList);
// // // // // // //         setLoading(false);
// // // // // // //       },
// // // // // // //       (err) => {
// // // // // // //         console.error("Error loading activity logs:", err);
// // // // // // //         setLoading(false);
// // // // // // //       }
// // // // // // //     );

// // // // // // //     return () => unsubscribe();
// // // // // // //   }, [user]);

// // // // // // //   // FILTERING & SORTING LOGIC (MEMOIZED)
// // // // // // //   const filteredLogs = useMemo(() => {
// // // // // // //     return logs
// // // // // // //       .filter((log) => {
// // // // // // //         const matchesSearch = log.action
// // // // // // //           ?.toLowerCase()
// // // // // // //           .includes(searchTerm.toLowerCase());
// // // // // // //         const matchesRole = filterRole ? log.role === filterRole : true;
// // // // // // //         return matchesSearch && matchesRole;
// // // // // // //       })
// // // // // // //       .sort((a, b) => {
// // // // // // //         switch (sortOption) {
// // // // // // //           case "a-z":
// // // // // // //             return a.user.localeCompare(b.user);
// // // // // // //           case "z-a":
// // // // // // //             return b.user.localeCompare(a.user);
// // // // // // //           case "oldest":
// // // // // // //             return a.timestamp?.seconds - b.timestamp?.seconds;
// // // // // // //           case "latest":
// // // // // // //           default:
// // // // // // //             return b.timestamp?.seconds - a.timestamp?.seconds;
// // // // // // //         }
// // // // // // //       });
// // // // // // //   }, [logs, searchTerm, filterRole, sortOption]);

// // // // // // //   // ACCESS CHECK
// // // // // // //   if (!user || user.role !== "admin") {
// // // // // // //     return (
// // // // // // //       <div className="container">
// // // // // // //         <h2>Access Denied</h2>
// // // // // // //         <p>You do not have permission to view this page. (Admin access only)</p>
// // // // // // //       </div>
// // // // // // //     );
// // // // // // //   }

// // // // // // //   if (loading) return <div className="container">Loading Activity Logs...</div>;

// // // // // // //   return (
// // // // // // //     <ActivityLogView
// // // // // // //       filteredLogs={filteredLogs}
// // // // // // //       searchTerm={searchTerm}
// // // // // // //       setSearchTerm={setSearchTerm}
// // // // // // //       filterRole={filterRole}
// // // // // // //       setFilterRole={setFilterRole}
// // // // // // //       sortOption={sortOption}
// // // // // // //       setSortOption={setSortOption}
// // // // // // //       expandedLog={expandedLog}
// // // // // // //       setExpandedLog={setExpandedLog}
// // // // // // //       // Pass helpers/handlers as props
// // // // // // //       getColor={getColor}
// // // // // // //       renderValue={renderValue}
// // // // // // //       handlePrint={handlePrint}
// // // // // // //     />
// // // // // // //   );
// // // // // // // };

// // // // // // // export default ActivityLogContainer;

// // // // // // import React, {
// // // // // //   useEffect,
// // // // // //   useState,
// // // // // //   useMemo,
// // // // // //   useRef,
// // // // // //   useCallback,
// // // // // // } from "react";
// // // // // // import {
// // // // // //   collection,
// // // // // //   onSnapshot,
// // // // // //   doc,
// // // // // //   updateDoc,
// // // // // //   addDoc,
// // // // // //   serverTimestamp,
// // // // // //   query,
// // // // // //   where,
// // // // // //   getDocs,
// // // // // // } from "firebase/firestore";
// // // // // // import { db } from "../../firebase";
// // // // // // import SalesPageView from "./SalesPageView";
// // // // // // import {
// // // // // //   calculateSubtotal,
// // // // // //   calculateTotal,
// // // // // //   // Assuming taxRate is defined here or imported
// // // // // // } from "./SalesPageUtils";
// // // // // // import { logActivity } from "../utils/logActivity";

// // // // // // const VAT_RATE = 0.075; // Assuming tax rate is fixed here for simplicity

// // // // // // const SalesPageContainer = ({ user, darkMode }) => {
// // // // // //   const [products, setProducts] = useState([]);
// // // // // //   const [cart, setCart] = useState([]);
// // // // // //   const [barcodeInput, setBarcodeInput] = useState("");
// // // // // //   const [scanMessage, setScanMessage] = useState(null);
// // // // // //   const [searchTerm, setSearchTerm] = useState("");
// // // // // //   const [filterCategory, setFilterCategory] = useState("");
// // // // // //   const [selectedProductId, setSelectedProductId] = useState("");
// // // // // //   const [selectedQuantity, setSelectedQuantity] = useState(1);
// // // // // //   const barcodeRef = useRef(null);

// // // // // //   // 1. Data Fetching (Products) - READ
// // // // // //   useEffect(() => {
// // // // // //     if (!user || !user.tenantId) return;

// // // // // //     // Define the tenant-specific collection path
// // // // // //     const productsCollectionRef = collection(
// // // // // //       db,
// // // // // //       "tenants",
// // // // // //       user.tenantId,
// // // // // //       "products"
// // // // // //     );

// // // // // //     const unsubscribe = onSnapshot(productsCollectionRef, (snapshot) => {
// // // // // //       const productList = snapshot.docs.map((doc) => ({
// // // // // //         id: doc.id,
// // // // // //         ...doc.data(),
// // // // // //       }));
// // // // // //       setProducts(productList);
// // // // // //     });
// // // // // //     return () => unsubscribe();
// // // // // //   }, [user]);

// // // // // //   // Utility to refocus on the barcode input
// // // // // //   const handleRefocus = useCallback(() => {
// // // // // //     if (barcodeRef.current) {
// // // // // //       barcodeRef.current.focus();
// // // // // //     }
// // // // // //   }, []);

// // // // // //   // Filtering and memoization logic
// // // // // //   const filteredProducts = useMemo(() => {
// // // // // //     return products.filter((product) => {
// // // // // //       const matchesSearch = product.name
// // // // // //         ?.toLowerCase()
// // // // // //         .includes(searchTerm.toLowerCase());
// // // // // //       const matchesCategory = filterCategory
// // // // // //         ? product.category === filterCategory
// // // // // //         : true;
// // // // // //       return matchesSearch && matchesCategory;
// // // // // //     });
// // // // // //   }, [products, searchTerm, filterCategory]);

// // // // // //   const selectedProduct = useMemo(() => {
// // // // // //     return products.find((p) => p.id === selectedProductId);
// // // // // //   }, [products, selectedProductId]);

// // // // // //   // Helper function to add item to cart
// // // // // //   const handleAddToCartLogic = useCallback(
// // // // // //     (product, qty) => {
// // // // // //       setScanMessage(null);
// // // // // //       if (!product || qty <= 0 || qty > product.quantity) {
// // // // // //         setScanMessage({
// // // // // //           type: "error",
// // // // // //           text: `Invalid quantity or product unavailable. Max: ${product.quantity}`,
// // // // // //         });
// // // // // //         return;
// // // // // //       }

// // // // // //       setCart((prevCart) => {
// // // // // //         const existingItem = prevCart.find((item) => item.id === product.id);
// // // // // //         if (existingItem) {
// // // // // //           const newQty = existingItem.quantity + qty;
// // // // // //           if (newQty > product.quantity) {
// // // // // //             setScanMessage({
// // // // // //               type: "error",
// // // // // //               text: `Cannot add. Total quantity exceeds stock (${product.quantity})`,
// // // // // //             });
// // // // // //             return prevCart;
// // // // // //           }
// // // // // //           return prevCart.map((item) =>
// // // // // //             item.id === product.id ? { ...item, quantity: newQty } : item
// // // // // //           );
// // // // // //         } else {
// // // // // //           setScanMessage({
// // // // // //             type: "success",
// // // // // //             text: `${product.name} added to cart.`,
// // // // // //           });
// // // // // //           return [...prevCart, { ...product, quantity: qty }];
// // // // // //         }
// // // // // //       });
// // // // // //       setBarcodeInput("");
// // // // // //       setSelectedProductId("");
// // // // // //       setSelectedQuantity(1);
// // // // // //       handleRefocus();
// // // // // //     },
// // // // // //     [handleRefocus]
// // // // // //   );

// // // // // //   const addToCart = useCallback(() => {
// // // // // //     if (selectedProduct) {
// // // // // //       handleAddToCartLogic(selectedProduct, selectedQuantity);
// // // // // //     }
// // // // // //   }, [selectedProduct, selectedQuantity, handleAddToCartLogic]);

// // // // // //   // 2. Barcode Lookup Function (Searches Firestore by barcodeId field) - READ (Query)
// // // // // //   const lookupProductByBarcode = useCallback(
// // // // // //     async (barcodeId) => {
// // // // // //       if (!user || !user.tenantId) return null;

// // // // // //       try {
// // // // // //         // Define the tenant-specific collection path
// // // // // //         const productsRef = collection(
// // // // // //           db,
// // // // // //           "tenants",
// // // // // //           user.tenantId,
// // // // // //           "products"
// // // // // //         );
// // // // // //         const q = query(productsRef, where("barcodeId", "==", barcodeId));
// // // // // //         const snapshot = await getDocs(q);

// // // // // //         if (snapshot.empty) {
// // // // // //           setScanMessage({
// // // // // //             type: "error",
// // // // // //             text: `Barcode ID "${barcodeId}" not found.`,
// // // // // //           });
// // // // // //           return null;
// // // // // //         }

// // // // // //         const productDoc = snapshot.docs[0];
// // // // // //         const productData = { id: productDoc.id, ...productDoc.data() };
// // // // // //         return productData;
// // // // // //       } catch (error) {
// // // // // //         console.error("Barcode lookup error:", error);
// // // // // //         setScanMessage({
// // // // // //           type: "error",
// // // // // //           text: "Barcode lookup failed due to system error.",
// // // // // //         });
// // // // // //         return null;
// // // // // //       }
// // // // // //     },
// // // // // //     [user]
// // // // // //   );

// // // // // //   const handleBarcodeScan = useCallback(
// // // // // //     async (e) => {
// // // // // //       e.preventDefault();
// // // // // //       const inputId = barcodeInput.trim();
// // // // // //       if (!inputId) return;

// // // // // //       setScanMessage({ type: "info", text: "Looking up product..." });

// // // // // //       // 1. Try matching by ID first (manual type-in)
// // // // // //       let product = products.find((p) => p.id === inputId);

// // // // // //       if (product) {
// // // // // //         handleAddToCartLogic(product, 1);
// // // // // //         handleRefocus();
// // // // // //         return;
// // // // // //       }

// // // // // //       // 2. If not found by ID, try looking up by Barcode ID (database query)
// // // // // //       product = await lookupProductByBarcode(inputId);

// // // // // //       if (product) {
// // // // // //         handleAddToCartLogic(product, 1);
// // // // // //         handleRefocus();
// // // // // //       } else {
// // // // // //         setScanMessage({
// // // // // //           type: "error",
// // // // // //           text: `Barcode ID "${inputId}" not found.`,
// // // // // //         });
// // // // // //         handleRefocus();
// // // // // //       }
// // // // // //     },
// // // // // //     [
// // // // // //       barcodeInput,
// // // // // //       products,
// // // // // //       handleAddToCartLogic,
// // // // // //       lookupProductByBarcode,
// // // // // //       handleRefocus,
// // // // // //     ]
// // // // // //   );

// // // // // //   const removeFromCart = useCallback((productId) => {
// // // // // //     setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
// // // // // //   }, []);

// // // // // //   const changeCartQuantity = useCallback(
// // // // // //     (productId, newQty) => {
// // // // // //       const productData = products.find((p) => p.id === productId);
// // // // // //       if (!productData) return;

// // // // // //       const maxQty = productData.quantity;

// // // // // //       if (newQty > maxQty) {
// // // // // //         setScanMessage({
// // // // // //           type: "error",
// // // // // //           text: `Cannot exceed stock limit of ${maxQty} for ${productData.name}.`,
// // // // // //         });
// // // // // //         newQty = maxQty;
// // // // // //       }
// // // // // //       if (newQty <= 0) newQty = 1;

// // // // // //       setCart((prevCart) =>
// // // // // //         prevCart.map((item) =>
// // // // // //           item.id === productId ? { ...item, quantity: newQty } : item
// // // // // //         )
// // // // // //       );
// // // // // //     },
// // // // // //     [products]
// // // // // //   );

// // // // // //   // 3. Checkout Logic (Standard) - WRITE/UPDATE
// // // // // //   const handleCheckout = async ({ subtotal, tax, total }) => {
// // // // // //     if (cart.length === 0 || !user || !user.tenantId)
// // // // // //       return alert("Cart is empty or User/Organization ID missing.");

// // // // // //     try {
// // // // // //       // a) Update stock - WRITE (UpdateDoc)
// // // // // //       for (let item of cart) {
// // // // // //         // Define the tenant-specific product document path
// // // // // //         const productRef = doc(
// // // // // //           db,
// // // // // //           "tenants",
// // // // // //           user.tenantId,
// // // // // //           "products",
// // // // // //           item.id
// // // // // //         );
// // // // // //         const productData = products.find((p) => p.id === item.id);
// // // // // //         const newQty = productData.quantity - item.quantity;
// // // // // //         if (newQty < 0) {
// // // // // //           alert(`Error: Not enough stock for ${item.name}`);
// // // // // //           return;
// // // // // //         }
// // // // // //         await updateDoc(productRef, { quantity: newQty });
// // // // // //       }

// // // // // //       // b) Log sales transaction - WRITE (AddDoc)
// // // // // //       // Define the tenant-specific activity log collection path
// // // // // //       const activityLogsCollectionRef = collection(
// // // // // //         db,
// // // // // //         "tenants",
// // // // // //         user.tenantId,
// // // // // //         "activityLogs"
// // // // // //       );

// // // // // //       await addDoc(activityLogsCollectionRef, {
// // // // // //         user: user?.name || user?.username || "Unknown",
// // // // // //         role: user?.role || "employee",
// // // // // //         action: "Sales Transaction",
// // // // // //         details: {
// // // // // //           items: cart.map((i) => ({
// // // // // //             name: i.name,
// // // // // //             category: i.category || "N/A",
// // // // // //             quantity: i.quantity,
// // // // // //             price: i.price,
// // // // // //           })),
// // // // // //           subtotal,
// // // // // //           tax,
// // // // // //           total,
// // // // // //         },
// // // // // //         timestamp: serverTimestamp(),
// // // // // //       });

// // // // // //       alert(`Checkout complete! Total: ₦${total.toFixed(2)}`);
// // // // // //       setCart([]);
// // // // // //     } catch (error) {
// // // // // //       console.error("Checkout failed:", error);
// // // // // //       alert("Checkout failed. Check console for details.");
// // // // // //     }
// // // // // //   };

// // // // // //   return (
// // // // // //     <SalesPageView
// // // // // //       darkMode={darkMode}
// // // // // //       // PROPS for Scanning
// // // // // //       barcodeRef={barcodeRef}
// // // // // //       barcodeInput={barcodeInput}
// // // // // //       setBarcodeInput={setBarcodeInput}
// // // // // //       handleBarcodeScan={handleBarcodeScan}
// // // // // //       scanMessage={scanMessage}
// // // // // //       handleRefocus={handleRefocus}
// // // // // //       setScanMessage={setScanMessage}
// // // // // //       // PROPS for Manual Lookup
// // // // // //       products={products}
// // // // // //       filteredProducts={filteredProducts}
// // // // // //       searchTerm={searchTerm}
// // // // // //       setSearchTerm={setSearchTerm}
// // // // // //       filterCategory={filterCategory}
// // // // // //       setFilterCategory={setFilterCategory}
// // // // // //       selectedProductId={selectedProductId}
// // // // // //       setSelectedProductId={setSelectedProductId}
// // // // // //       selectedProduct={selectedProduct}
// // // // // //       selectedQuantity={selectedQuantity}
// // // // // //       setSelectedQuantity={setSelectedQuantity}
// // // // // //       addToCart={addToCart}
// // // // // //       // PROPS for Cart/Checkout
// // // // // //       cart={cart}
// // // // // //       removeFromCart={removeFromCart}
// // // // // //       changeCartQuantity={changeCartQuantity}
// // // // // //       calculateSubtotal={calculateSubtotal}
// // // // // //       calculateTotal={calculateTotal}
// // // // // //       taxRate={VAT_RATE}
// // // // // //       handleCheckout={handleCheckout}
// // // // // //     />
// // // // // //   );
// // // // // // };

// // // // // // export default SalesPageContainer;

// // // // // import React, { useEffect, useState } from "react";
// // // // // import { collection, onSnapshot, doc, deleteDoc } from "firebase/firestore";
// // // // // import { db } from "../firebase";
// // // // // import { logActivity } from "./utils/logActivity";
// // // // // import { getPermissions } from "./utils/permissions";

// // // // // const ProductList = ({ user }) => {
// // // // //   const [products, setProducts] = useState([]);
// // // // //   const [loading, setLoading] = useState(true);
// // // // //   const [error, setError] = useState(null);

// // // // //   // 1. Data Fetching (Snapshot Listener)
// // // // //   useEffect(() => {
// // // // //     if (!user || !user.tenantId) {
// // // // //       setLoading(false);
// // // // //       return setError("Authentication required. Missing Organization ID.");
// // // // //     }
// // // // //     if (!getPermissions(user, "product:read")) {
// // // // //       setLoading(false);
// // // // //       return setError("Permission Denied: You cannot view products.");
// // // // //     }

// // // // //     // Define the tenant-specific collection path: /tenants/{tenantId}/products
// // // // //     const productsCollectionRef = collection(
// // // // //       db,
// // // // //       "tenants",
// // // // //       user.tenantId,
// // // // //       "products"
// // // // //     );

// // // // //     // Set up the snapshot listener on the correct path
// // // // //     const unsubscribe = onSnapshot(
// // // // //       productsCollectionRef,
// // // // //       (snapshot) => {
// // // // //         const productList = snapshot.docs.map((doc) => ({
// // // // //           id: doc.id,
// // // // //           ...doc.data(),
// // // // //         }));
// // // // //         setProducts(productList);
// // // // //         setLoading(false);
// // // // //       },
// // // // //       (err) => {
// // // // //         console.error("Firestore listen error:", err);
// // // // //         setError("Failed to load products.");
// // // // //         setLoading(false);
// // // // //       }
// // // // //     );

// // // // //     return () => unsubscribe();
// // // // //   }, [user]);

// // // // //   // 2. Handle Deletion
// // // // //   const handleDelete = async (productId, name) => {
// // // // //     if (!user || !user.tenantId) return alert("Authentication required.");
// // // // //     if (!getPermissions(user, "product:delete"))
// // // // //       return alert("Permission Denied: You cannot delete products.");
// // // // //     if (!window.confirm(`Are you sure you want to delete ${name}?`)) return;

// // // // //     try {
// // // // //       // Define the tenant-specific document path
// // // // //       const productDocRef = doc(
// // // // //         db,
// // // // //         "tenants",
// // // // //         user.tenantId,
// // // // //         "products",
// // // // //         productId
// // // // //       );
// // // // //       await deleteDoc(productDocRef);

// // // // //       // Log activity
// // // // //       await logActivity(user, "Deleted Product", { productId, name });
// // // // //     } catch (e) {
// // // // //       console.error("Error deleting product:", e);
// // // // //       alert("Error deleting product.");
// // // // //     }
// // // // //   };

// // // // //   if (loading) return <div className="container">Loading products...</div>;
// // // // //   if (error) return <div className="container error-message">{error}</div>;

// // // // //   return (
// // // // //     <div className="product-list-container">
// // // // //       <h2>Products for Your Organization</h2>
// // // // //       {products.length === 0 ? (
// // // // //         <p>No products found. Add one to get started!</p>
// // // // //       ) : (
// // // // //         <table>
// // // // //           <thead>
// // // // //             <tr>
// // // // //               <th>Name</th>
// // // // //               <th>Category</th>
// // // // //               <th>Price</th>
// // // // //               <th>Quantity</th>
// // // // //               <th>Barcode ID</th>
// // // // //               <th>Actions</th>
// // // // //             </tr>
// // // // //           </thead>
// // // // //           <tbody>
// // // // //             {products.map((p) => (
// // // // //               <tr key={p.id}>
// // // // //                 <td>{p.name}</td>
// // // // //                 <td>{p.category}</td>
// // // // //                 <td>₦{p.price.toFixed(2)}</td>
// // // // //                 <td>{p.quantity}</td>
// // // // //                 <td>{p.barcodeId || "N/A"}</td>
// // // // //                 <td>
// // // // //                   {getPermissions(user, "product:update") && (
// // // // //                     <button
// // // // //                       onClick={() =>
// // // // //                         console.log("Navigate to edit page for", p.id)
// // // // //                       }
// // // // //                     >
// // // // //                       Edit
// // // // //                     </button>
// // // // //                   )}
// // // // //                   {getPermissions(user, "product:delete") && (
// // // // //                     <button onClick={() => handleDelete(p.id, p.name)}>
// // // // //                       Delete
// // // // //                     </button>
// // // // //                   )}
// // // // //                 </td>
// // // // //               </tr>
// // // // //             ))}
// // // // //           </tbody>
// // // // //         </table>
// // // // //       )}
// // // // //     </div>
// // // // //   );
// // // // // };

// // // // // export default ProductList;

// // // // import React, { useState } from "react";
// // // // import { signInWithEmailAndPassword } from "firebase/auth";
// // // // import { doc, getDoc } from "firebase/firestore";
// // // // import { auth, db } from "../firebase";

// // // // const Login = ({ setUser }) => {
// // // //   const [email, setEmail] = useState("");
// // // //   const [password, setPassword] = useState("");
// // // //   const [error, setError] = useState(null);

// // // //   const handleLogin = async (e) => {
// // // //     e.preventDefault();
// // // //     setError(null);
// // // //     try {
// // // //       const userCredential = await signInWithEmailAndPassword(
// // // //         auth,
// // // //         email,
// // // //         password
// // // //       );
// // // //       const uid = userCredential.user.uid;

// // // //       // 1. Fetch user data from the global '/users' collection
// // // //       const userDocRef = doc(db, "users", uid);
// // // //       const userDocSnap = await getDoc(userDocRef);

// // // //       if (userDocSnap.exists()) {
// // // //         const userData = userDocSnap.data();

// // // //         // 2. CRITICAL: The user profile MUST contain 'tenantId' to link them to an organization.
// // // //         if (!userData.tenantId) {
// // // //           setError("User profile is incomplete. Missing organization ID.");
// // // //           auth.signOut();
// // // //           return;
// // // //         }

// // // //         // 3. Set the user state with the tenantId from their profile
// // // //         const userWithTenantId = {
// // // //           ...userData,
// // // //           id: uid,
// // // //           tenantId: userData.tenantId, // Links the user to their organization's data
// // // //         };

// // // //         setUser(userWithTenantId);
// // // //         // Clear form fields
// // // //         setEmail("");
// // // //         setPassword("");
// // // //       } else {
// // // //         setError("User profile not found in database.");
// // // //         auth.signOut();
// // // //       }
// // // //     } catch (err) {
// // // //       console.error("Login failed:", err);
// // // //       setError("Login failed. Check your email and password.");
// // // //     }
// // // //   };

// // // //   return (
// // // //     <div className="login-container">
// // // //       <h2>Organization Login</h2>
// // // //       <form onSubmit={handleLogin}>
// // // //         <input
// // // //           type="email"
// // // //           placeholder="Email"
// // // //           value={email}
// // // //           onChange={(e) => setEmail(e.target.value)}
// // // //           required
// // // //         />
// // // //         <input
// // // //           type="password"
// // // //           placeholder="Password"
// // // //           value={password}
// // // //           onChange={(e) => setPassword(e.target.value)}
// // // //           required
// // // //         />
// // // //         <button type="submit">Login</button>
// // // //       </form>
// // // //       {error && <p className="error">{error}</p>}
// // // //     </div>
// // // //   );
// // // // };

// // // // export default Login;

// // // import React, { useState, useEffect } from "react";
// // // import { doc, getDoc, updateDoc } from "firebase/firestore";
// // // import { db } from "../../firebase";
// // // import { logActivity } from "../utils/logActivity";
// // // import { checkPermissions } from "../utils/permissions";

// // // const EditProduct = ({ user, productId }) => {
// // //   const [name, setName] = useState("");
// // //   const [price, setPrice] = useState("");
// // //   const [quantity, setQuantity] = useState("");
// // //   const [category, setCategory] = useState("");
// // //   const [barcodeId, setBarcodeId] = useState("");
// // //   const [loading, setLoading] = useState(true);
// // //   const [error, setError] = useState(null);

// // //   // 1. Fetch the specific product for the current organization
// // //   useEffect(() => {
// // //     const fetchProduct = async () => {
// // //       setLoading(true);
// // //       setError(null);
// // //       if (!productId || !user || !user.tenantId) {
// // //         setLoading(false);
// // //         return setError("Missing Product ID or Organization ID.");
// // //       }
// // //       if (!checkPermissions(user, "product:read")) {
// // //         setLoading(false);
// // //         return setError("Permission Denied: You cannot view products.");
// // //       }

// // //       try {
// // //         // Define the tenant-specific document path: /tenants/{tenantId}/products/{productId}
// // //         const productDocRef = doc(
// // //           db,
// // //           "tenants",
// // //           user.tenantId,
// // //           "products",
// // //           productId
// // //         );
// // //         const docSnap = await getDoc(productDocRef);

// // //         if (docSnap.exists()) {
// // //           const data = docSnap.data();
// // //           setName(data.name || "");
// // //           setPrice(data.price || "");
// // //           setQuantity(data.quantity || "");
// // //           setCategory(data.category || "");
// // //           setBarcodeId(data.barcodeId || "");
// // //         } else {
// // //           setError("Product not found or access denied.");
// // //         }
// // //       } catch (e) {
// // //         console.error("Error fetching product:", e);
// // //         setError("Error fetching product data.");
// // //       } finally {
// // //         setLoading(false);
// // //       }
// // //     };
// // //     fetchProduct();
// // //   }, [productId, user]);

// // //   // 2. Handle the update to the product document
// // //   const handleUpdateProduct = async (e) => {
// // //     e.preventDefault();
// // //     setError(null);
// // //     if (!user || !user.tenantId)
// // //       return setError("Authentication Error: Missing ID.");
// // //     if (!checkPermissions(user, "product:update"))
// // //       return setError("Permission Denied: You cannot edit products.");

// // //     // Simple validation
// // //     if (!name || !price || !quantity) {
// // //       return setError("Please fill in all required fields.");
// // //     }

// // //     try {
// // //       // Define the tenant-specific document path
// // //       const productDocRef = doc(
// // //         db,
// // //         "tenants",
// // //         user.tenantId,
// // //         "products",
// // //         productId
// // //       );

// // //       const updatedData = {
// // //         name,
// // //         price: parseFloat(price),
// // //         quantity: parseInt(quantity, 10),
// // //         category,
// // //         barcodeId: barcodeId || null,
// // //       };

// // //       await updateDoc(productDocRef, updatedData);

// // //       // 3. Log activity
// // //       await logActivity(user, "Edited Product", { productId, ...updatedData });

// // //       alert("Product updated successfully!");
// // //     } catch (e) {
// // //       console.error("Error updating product:", e);
// // //       setError("Error updating product. Check console for details.");
// // //     }
// // //   };

// // //   if (loading) return <div className="container">Loading product...</div>;
// // //   if (error) return <div className="container error-message">{error}</div>;

// // //   return (
// // //     <div className="edit-product-container">
// // //       <h2>Edit Product: {name}</h2>
// // //       <form onSubmit={handleUpdateProduct}>
// // //         <input
// // //           type="text"
// // //           placeholder="Product Name"
// // //           value={name}
// // //           onChange={(e) => setName(e.target.value)}
// // //           required
// // //         />
// // //         <input
// // //           type="text"
// // //           placeholder="Barcode ID (Optional)"
// // //           value={barcodeId}
// // //           onChange={(e) => setBarcodeId(e.target.value)}
// // //         />
// // //         <input
// // //           type="number"
// // //           placeholder="Price"
// // //           value={price}
// // //           onChange={(e) => setPrice(e.target.value)}
// // //           min="0.01"
// // //           step="0.01"
// // //           required
// // //         />
// // //         <input
// // //           type="number"
// // //           placeholder="Quantity"
// // //           value={quantity}
// // //           onChange={(e) => setQuantity(e.target.value)}
// // //           min="0"
// // //           required
// // //         />
// // //         <input
// // //           type="text"
// // //           placeholder="Category"
// // //           value={category}
// // //           onChange={(e) => setCategory(e.target.value)}
// // //         />
// // //         <button type="submit">Update Product</button>
// // //       </form>
// // //       {error && <p className="error-message">{error}</p>}
// // //     </div>
// // //   );
// // // };

// // // export default EditProduct;

// // import React, { useState } from "react";
// // import { collection, addDoc, serverTimestamp } from "firebase/firestore";
// // import { db } from "../firebase";
// // import { logActivity } from "./utils/logActivity";
// // import { getPermissions } from "./utils/permissions";

// // const AddProduct = ({ user }) => {
// //   const [name, setName] = useState("");
// //   const [price, setPrice] = useState("");
// //   const [quantity, setQuantity] = useState("");
// //   const [category, setCategory] = useState("");
// //   const [barcodeId, setBarcodeId] = useState("");
// //   const [error, setError] = useState(null);

// //   const handleAddProduct = async (e) => {
// //     e.preventDefault();
// //     setError(null);

// //     if (!user || !user.tenantId) {
// //       return setError("Authentication Error: User or Organization ID missing.");
// //     }
// //     if (!getPermissions(user, "product:create")) {
// //       return setError("Permission Denied: You cannot add products.");
// //     }

// //     // Simple validation (you'll have more robust checks)
// //     if (!name || !price || !quantity) {
// //       return setError("Please fill in all required fields.");
// //     }

// //     try {
// //       // 1. Define the tenant-specific collection path: /tenants/{tenantId}/products
// //       const productsCollectionRef = collection(
// //         db,
// //         "tenants",
// //         user.tenantId,
// //         "products"
// //       );

// //       const newProduct = {
// //         name,
// //         price: parseFloat(price),
// //         quantity: parseInt(quantity, 10),
// //         category,
// //         barcodeId: barcodeId || null,
// //         createdAt: serverTimestamp(),
// //       };

// //       await addDoc(productsCollectionRef, newProduct);

// //       // 2. Log activity
// //       await logActivity(user, "Added Product", newProduct);

// //       alert("Product added successfully!");
// //       setName("");
// //       setPrice("");
// //       setQuantity("");
// //       setCategory("");
// //       setBarcodeId("");
// //     } catch (error) {
// //       console.error("Error adding product:", error);
// //       setError("Error adding product. Check console for details.");
// //     }
// //   };

// //   return (
// //     <div className="add-product-container">
// //       <h2>Add New Product</h2>
// //       <form onSubmit={handleAddProduct}>
// //         <input
// //           type="text"
// //           placeholder="Product Name"
// //           value={name}
// //           onChange={(e) => setName(e.target.value)}
// //           required
// //         />
// //         <input
// //           type="text"
// //           placeholder="Barcode ID (Optional)"
// //           value={barcodeId}
// //           onChange={(e) => setBarcodeId(e.target.value)}
// //         />
// //         <input
// //           type="number"
// //           placeholder="Price"
// //           value={price}
// //           onChange={(e) => setPrice(e.target.value)}
// //           min="0.01"
// //           step="0.01"
// //           required
// //         />
// //         <input
// //           type="number"
// //           placeholder="Quantity"
// //           value={quantity}
// //           onChange={(e) => setQuantity(e.target.value)}
// //           min="1"
// //           required
// //         />
// //         <input
// //           type="text"
// //           placeholder="Category"
// //           value={category}
// //           onChange={(e) => setCategory(e.target.value)}
// //         />
// //         <button type="submit">Add Product</button>
// //       </form>
// //       {error && <p className="error-message">{error}</p>}
// //     </div>
// //   );
// // };

// // export default AddProduct;

// import { addDoc, collection, serverTimestamp } from "firebase/firestore";
// import { db } from "../../firebase";

// /**
//  * Logs a user action to the activityLogs collection, scoped by tenantId.
//  * @param {Object} user - The logged-in user (must have username, role, and tenantId)
//  * @param {string} action - Description of what happened (e.g., "Deleted product")
//  * @param {Object} [details] - Optional extra info (e.g., { name, price, category })
//  */
// export const logActivity = async (user, action, details = {}) => {
//   try {
//     // CRITICAL: Ensure user and tenantId exist
//     if (!user || !user.tenantId) {
//       console.warn(
//         "Attempted to log activity without a valid user or tenantId."
//       );
//       return;
//     }

//     // Define the tenant-specific collection path: /tenants/{tenantId}/activityLogs
//     const activityLogsCollectionRef = collection(
//       db,
//       "tenants",
//       user.tenantId,
//       "activityLogs"
//     );

//     await addDoc(activityLogsCollectionRef, {
//       user: user.username || "Unknown",
//       role: user.role || "Unknown",
//       action,
//       details,
//       timestamp: serverTimestamp(),
//     });
//   } catch (error) {
//     console.error("Error logging activity:", error);
//   }
// };
