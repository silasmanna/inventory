import React, { useState, useEffect } from "react";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "../../firebase";
import { logActivity } from "../utils/logActivity";

const EditProduct = ({ productId, onClose, darkMode, user }) => {
  const [product, setProduct] = useState(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      const docRef = doc(db, "products", productId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setProduct(data);
        setName(data.name);
        setCategory(data.category);
        setPrice(data.price);
        setQuantity(data.quantity);
      }
    };
    fetchProduct();
  }, [productId]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!product) return;

    try {
      const oldValues = { ...product };

      const docRef = doc(db, "products", productId);
      await updateDoc(docRef, {
        name,
        category,
        price: Number(price),
        quantity: Number(quantity),
      });

      await logActivity(user, "Edited product", {
        old: oldValues,
        new: {
          name,
          category,
          price: Number(price),
          quantity: Number(quantity),
        },
      });

      setMessage("✅ Product updated successfully!");
      setTimeout(() => {
        setMessage("");
        onClose();
      }, 1000);
    } catch (err) {
      setMessage("❌ Error updating product: " + err.message);
    }
  };

  if (!product) return <p style={{ padding: "10px" }}>Loading...</p>;

  return (
    <div className={`edit-product-container ${darkMode ? "dark-mode" : ""}`}>
      <h3>Edit Product</h3>
      <form onSubmit={handleUpdate} className="edit-product-form">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Product Name"
          className="edit-input-field"
        />
        <input
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Category"
          className="edit-input-field"
        />
        <input
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          type="number"
          placeholder="Price"
          className="edit-input-field"
        />
        <input
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          type="number"
          placeholder="Quantity"
          className={`edit-input-field ${quantity < 5 ? "low-quantity" : ""}`}
        />
        <div className="edit-buttons">
          <button type="submit" className="btn-edit-save">
            Save Changes
          </button>
          <button type="button" onClick={onClose} className="btn-edit-cancel">
            Cancel
          </button>
        </div>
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

export default EditProduct;
