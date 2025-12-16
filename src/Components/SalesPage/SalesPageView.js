// src/components/SalesPageView.jsx - COMPLETE UPDATED CODE

import React, { useState, useCallback, useRef } from "react";
import Webcam from "react-webcam";
import { BrowserMultiFormatReader, DecodeHintType } from "@zxing/library";
import "./Sales.css";

// Constraints for the camera: Requesting higher resolution for better barcode clarity
const videoConstraints = {
  facingMode: "user",
  width: { ideal: 1280 },
  height: { ideal: 720 },
};

// ZXing Decoder instance and hints
const hints = new Map();
hints.set(DecodeHintType.POSSIBLE_FORMATS, [
  // List common formats for faster decoding
  "CODE_128",
  "EAN_13",
  "EAN_8",
  "UPC_A",
  "UPC_E",
  "QR_CODE",
  "DATA_MATRIX",
]);
const codeReader = new BrowserMultiFormatReader(hints);

const SalesPageView = ({
  darkMode, // PROPS for Scanning
  barcodeRef,
  barcodeInput,
  setBarcodeInput,
  handleBarcodeScan,
  scanMessage,
  handleRefocus,
  setScanMessage, // PROPS for Manual Lookup
  products,
  filteredProducts,
  searchTerm,
  setSearchTerm,
  filterCategory,
  setFilterCategory,
  selectedProductId,
  setSelectedProductId,
  selectedProduct,
  selectedQuantity,
  setSelectedQuantity,
  addToCart, // PROPS for Cart/Checkout
  cart,
  removeFromCart,
  changeCartQuantity,
  calculateSubtotal,
  calculateTotal,
  taxRate,
  handleCheckout,
}) => {
  const subtotal = calculateSubtotal(cart);
  const total = calculateTotal(subtotal, taxRate);
  const tax = subtotal * taxRate; // ⭐️ NEW: Added 'upload' to the modes ⭐️

  const [scanMode, setScanMode] = useState("camera"); // Ref for the Webcam's video element

  const webcamRef = useRef(null);
  const [isStreamReady, setIsStreamReady] = useState(false); // ⭐️ NEW FUNCTION: Handle Image File Upload ⭐️

  const handleImageUpload = useCallback(
    (event) => {
      setScanMessage(null);
      const file = event.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = async (e) => {
        const imageSrc = e.target.result; // Base64 or data URL

        try {
          // Decode the image data
          const result = await codeReader.decodeFromImageUrl(imageSrc);

          if (result && result.getText()) {
            const scannedId = result.getText();
            setBarcodeInput(scannedId);
            setScanMessage({
              type: "success",
              text: `Barcode decoded: ${scannedId}. Adding to cart...`,
            }); // Trigger the container's lookup logic

            handleBarcodeScan({ preventDefault: () => {} });
          } else {
            console.error("No barcode found in the uploaded image.");
            if (setScanMessage)
              setScanMessage({
                type: "error",
                text: "Upload failed: No readable barcode found in the image.",
              });
          }
        } catch (err) {
          console.error("Decoding error on upload:", err);
          if (setScanMessage)
            setScanMessage({
              type: "error",
              text: "Upload failed. Ensure the image is clear and contains a supported barcode.",
            });
        }
      };
      reader.readAsDataURL(file);
    },
    [handleBarcodeScan, setBarcodeInput, setScanMessage]
  ); // Existing Snapshot Scan Function

  const captureAndDecode = useCallback(async () => {
    if (!webcamRef.current) return;
    if (setScanMessage) setScanMessage(null);

    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) return;

    try {
      const result = await codeReader.decodeFromImageUrl(imageSrc);

      if (result && result.getText()) {
        const scannedId = result.getText();
        setBarcodeInput(scannedId);
        handleBarcodeScan({ preventDefault: () => {} });
      } else {
        console.error("No barcode found in the snapshot.");
        if (setScanMessage)
          setScanMessage({
            type: "error",
            text: "Scan failed. Try adjusting focus/distance.",
          });
      }
    } catch (err) {
      console.error("Decoding error:", err);
      if (setScanMessage)
        setScanMessage({
          type: "error",
          text: "Scan failed. Try adjusting focus/distance.",
        });
    }
  }, [handleBarcodeScan, setBarcodeInput, setScanMessage]); // EVENT: Confirms the video stream has successfully started

  const handleUserMedia = useCallback(() => {
    setIsStreamReady(true);
    console.log("Webcam stream is now active and ready for snapshots.");
  }, []);

  const uniqueCategories = [...new Set(products.map((p) => p.category))];

  return (
    <div className={`container sales-page-view ${darkMode ? "dark-mode" : ""}`}>
            <h1>Sales Checkout</h1>
      <hr />
      {/* ⭐️ NEW WRAPPER ADDED HERE FOR GRID LAYOUT ⭐️ */}
      <div className="sales-content-wrapper">
           
        {/* ----------------------------------------------------------------- */}
                {/* 🟢 LEFT COLUMN: SCANNING AND LOOKUP */}   
        {/* ----------------------------------------------------------------- */}
           
        <div className="input-panel">
                    {/* --- MAIN SYSTEM: BARCODE SCANNING TABS --- */}     
          <div className="barcode-scan-area card-panel">
                   
            <h3>
                       
              <span role="img" aria-label="scanner">
                                ⚡️          
              </span>
                            Scan Product        
            </h3>
                        {/* Tabs for switching mode */}       
            <div className="scan-mode-tabs">
                       
              <button
                onClick={() => {
                  setScanMode("camera");
                }}
                className={`mode-tab ${
                  scanMode === "camera" ? "active-tab" : ""
                }`}
              >
                                Camera Scan          
              </button>
                       
              <button
                onClick={() => {
                  setScanMode("upload");
                }}
                className={`mode-tab ${
                  scanMode === "upload" ? "active-tab" : ""
                }`}
              >
                                Image Upload          
              </button>
                       
              <button
                onClick={() => {
                  setScanMode("manual");
                  handleRefocus();
                }}
                className={`mode-tab ${
                  scanMode === "manual" ? "active-tab" : ""
                }`}
              >
                                Manual Scan / Type-in          
              </button>
                     
            </div>
                        {/* 1. Camera Scan View */}       
            {scanMode === "camera" && (
              <div className="camera-scan-view">
                           
                <p className="camera-tip">
                  Center the barcode and click the button.
                </p>
                           
                <div className="webcam-container">
                               
                  <Webcam
                    audio={false}
                    ref={webcamRef}
                    height={300}
                    width="100%"
                    screenshotFormat="image/jpeg"
                    videoConstraints={videoConstraints}
                    onUserMedia={handleUserMedia}
                  />
                             
                </div>
                           
                {isStreamReady ? (
                  <button onClick={captureAndDecode} className="btn-scan">
                                        Take Snapshot & Scan              
                  </button>
                ) : (
                  <p className="camera-status">Waiting for camera stream...</p>
                )}
                         
              </div>
            )}
                        {/* 2. Image Upload View */}       
            {scanMode === "upload" && (
              <div className="upload-scan-view">
                                <h4>Upload Barcode Image</h4>           
                <p>
                                    Upload a clear photo of the barcode taken
                  with a high-resolution                   camera.              
                </p>
                           
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="file-input"
                />
                         
              </div>
            )}
                        {/* 3. Manual Scan/Type-in View */}       
            {scanMode === "manual" && (
              <form
                onSubmit={handleBarcodeScan}
                className="barcode-scanner-form"
              >
                           
                <input
                  ref={barcodeRef}
                  type="text"
                  placeholder="Type or scan barcode ID..."
                  value={barcodeInput}
                  onChange={(e) => setBarcodeInput(e.target.value)}
                  onBlur={handleRefocus}
                  autoFocus
                  className="barcode-input-field"
                />
                           
                <button type="submit" style={{ display: "none" }}>
                                    Scan            
                </button>
                         
              </form>
            )}
                        {/* Scan Feedback Message */}       
            {scanMessage && (
              <p
                className={`scan-feedback ${
                  scanMessage.type === "error" ? "error-text" : "success-text"
                }`}
              >
                                {scanMessage.text}         
              </p>
            )}
                 
          </div>
                    <hr className="panel-divider" />     
          {/* --- BACKUP SYSTEM: MANUAL PRODUCT LOOKUP --- */}     
          <div className="manual-checkout-area card-panel">
                   
            <h3>
                       
              <span role="img" aria-label="manual">
                                📋          
              </span>
                            Manual Product Lookup        
            </h3>
                        {/* --- FILTERS --- */}       
            <div className="filters">
                       
              <input
                type="text"
                placeholder="Search product..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
                       
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="category-select"
              >
                                <option value="">All Categories</option>       
                   
                {uniqueCategories.map((cat) => (
                  <option key={cat} value={cat}>
                                        {cat}             
                  </option>
                ))}
                         
              </select>
                     
            </div>
                        {/* --- PRODUCT SELECTION --- */}       
            <div className="product-selection">
                       
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="product-dropdown"
              >
                                <option value="">Select a product</option>     
                     
                {filteredProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                                        {p.name} — ₦{p.price} — Qty:
                    {p.quantity}             
                  </option>
                ))}
                         
              </select>
                       
              {selectedProduct && (
                <div className="product-actions">
                               
                  <input
                    type="number"
                    min="1"
                    max={selectedProduct.quantity}
                    value={selectedQuantity}
                    onChange={(e) =>
                      setSelectedQuantity(Number(e.target.value))
                    }
                  />
                               
                  <button onClick={addToCart} className="btn-sales">
                                        Add to Cart              
                  </button>
                             
                </div>
              )}
                     
            </div>
                 
          </div>
             
        </div>
        {/* ----------------------------------------------------------------- */}
                {/* 🟡 RIGHT COLUMN: CART AND CHECKOUT */}   
        {/* ----------------------------------------------------------------- */}
           
        <div className="cart card-panel">
               
          <h3>
                   
            <span role="img" aria-label="cart">
                            🛒        
            </span>
                        Current Order      
          </h3>
               
          {cart.length === 0 ? (
            <p className="empty-cart-message">
              Cart is empty. Add items to begin checkout.
            </p>
          ) : (
            <ul className="cart-list">
                       
              {cart.map((item) => (
                <li key={item.id} className="cart-item">
                               <span className="item-name">{item.name}</span>   
                             
                  <div className="item-controls">
                                        Qty:                
                    <input
                      type="number"
                      min="1"
                      max={products.find((p) => p.id === item.id)?.quantity}
                      value={item.quantity}
                      onChange={(e) =>
                        changeCartQuantity(item.id, Number(e.target.value))
                      }
                    />
                                   
                    <span className="item-price">
                                            ₦
                      {(item.price * item.quantity).toFixed(2)}                 
                    </span>
                                   
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="btn-remove"
                    >
                                            🗑                
                    </button>
                                 
                  </div>
                             
                </li>
              ))}
                     
            </ul>
          )}
               
          <div className="checkout-summary">
                   
            <p>
              Subtotal:
              <span className="price-value">₦{subtotal.toFixed(2)}</span>
            </p>
                   
            <p>
              Tax: <span className="price-value">₦{tax.toFixed(2)}</span>
            </p>
                   
            <p className="total-row">
                       
              <strong>
                Total: <span className="price-value">₦{total.toFixed(2)}</span>
              </strong>
                     
            </p>
                   
            <button
              onClick={() => handleCheckout({ subtotal, tax, total })}
              disabled={cart.length === 0}
              className="btn-sales btn-checkout"
            >
                            Finalize Checkout        
            </button>
                 
          </div>
             
        </div>
      </div>
    </div>
  );
};

export default SalesPageView;
