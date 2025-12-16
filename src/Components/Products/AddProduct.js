import React, { useState } from "react";
import { collection, addDoc, Timestamp } from "firebase/firestore";
import { db } from "../../firebase";
import { logActivity } from "../utils/logActivity";

const AddProduct = ({ darkMode, user }) => {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [message, setMessage] = useState("");

  // Helper function to generate a short, unique numeric ID
  const generateUniqueBarcodeId = () => {
    // A simple, fast way to get a unique number based on timestamp and randomness
    const timestampPart = Date.now().toString().slice(-8); // Last 8 digits of timestamp
    const randomPart = Math.floor(Math.random() * 900) + 100; // 3 random digits
    return `${timestampPart}${randomPart}`; // e.g., "54687293145"
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const barcodeId = generateUniqueBarcodeId(); // ⬅️ NEW: Generate unique ID

      await addDoc(collection(db, "products"), {
        name,
        category,
        price: Number(price),
        quantity: Number(quantity),
        barcodeId: barcodeId, // ⬅️ NEW: Store the unique ID
        timestamp: Timestamp.now(),
      });

      // Log the action
      await logActivity(user, "Added product", {
        name,
        category,
        price: Number(price),
        quantity: Number(quantity),
        barcodeId: barcodeId, // ⬅️ Log the barcode ID
      });

      setMessage("✅ Product added successfully! Barcode ID: " + barcodeId);
      setName("");
      setCategory("");
      setPrice("");
      setQuantity("");
      setTimeout(() => setMessage(""), 5000);
    } catch (err) {
      setMessage("❌ Error adding product: " + err.message);
      setTimeout(() => setMessage(""), 5000);
    }
  };

  return (
    <div className={`add-product-container ${darkMode ? "dark-mode" : ""}`}>
      <h2>Add Product</h2>
      <form onSubmit={handleAdd} className="add-product-form">
        <input
          type="text"
          placeholder="Product Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="input-field"
        />
        <input
          type="text"
          placeholder="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          required
          className="input-field"
        />
        <input
          type="number"
          placeholder="Price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
          className="input-field"
        />
        <input
          type="number"
          placeholder="Quantity"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          required
          className="input-field"
          style={{ borderColor: quantity < 5 ? "red" : "" }}
        />
        <button type="submit" className="btn-add">
          Add Product
        </button>
      </form>

      {message && (
        <p
          className={`message ${
            message.includes("✅") ? "message-success" : "message-error"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
};

export default AddProduct;
