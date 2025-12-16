// SalesPageUtils.js

// Calculation Helpers
export const calculateSubtotal = (cart) =>
  cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

export const calculateTotal = (subtotal, taxRate) =>
  subtotal + subtotal * taxRate;

// Print Helper
export const printReceipt = (cart, subtotal, tax, total, user) => {
  let receiptWindow = window.open("", "PRINT", "height=700,width=800");

  if (receiptWindow && receiptWindow.document) {
    receiptWindow.document.open();
    receiptWindow.document.write(`
      <html>
        <head>
          <title>Receipt</title>
          <style>
            body { font-family: 'Arial', sans-serif; padding: 20px; background: #f9f9f9; }
            h1 { text-align: center; margin-bottom: 20px; }
            .info { margin-bottom: 10px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #444; padding: 8px; text-align: left; }
            th { background: #222; color: #fff; }
            tfoot td { font-weight: bold; background: #eee; }
            .total { text-align: right; margin-top: 20px; font-size: 18px; }
          </style>
        </head>
        <body>
          <h1>Sales Receipt</h1>
          <div class="info"><strong>Employee:</strong> ${
            user.name || user.username
          }</div>
          <div class="info"><strong>Date:</strong> ${new Date().toLocaleString()}</div>
          <table>
            <thead>
              <tr><th>Item</th><th>Qty</th><th>Price (₦)</th><th>Total (₦)</th></tr>
            </thead>
            <tbody>
              ${cart
                .map(
                  (item) =>
                    `<tr>
                      <td>${item.name}</td>
                      <td>${item.quantity}</td>
                      <td>${item.price.toFixed(2)}</td>
                      <td>${(item.price * item.quantity).toFixed(2)}</td>
                    </tr>`
                )
                .join("")}
            </tbody>
            <tfoot>
              <tr><td colspan="3">Subtotal</td><td>₦${subtotal.toFixed(
                2
              )}</td></tr>
              <tr><td colspan="3">Tax (7.5%)</td><td>₦${tax.toFixed(
                2
              )}</td></tr>
              <tr><td colspan="3"><strong>Total</strong></td><td><strong>₦${total.toFixed(
                2
              )}</strong></td></tr>
            </tfoot>
          </table>
        </body>
      </html>
    `);
    receiptWindow.document.close();
    setTimeout(() => {
      receiptWindow.focus();
      receiptWindow.print();
    }, 400);
  } else {
    // Fallback: open simple message if popup blocked
    const newTab = window.open("about:blank", "_self");
    if (newTab && newTab.document) {
      newTab.document.write(`
        <html><body><h1>Receipt</h1><p>Unable to open print window. Please print manually.</p></body></html>
      `);
      newTab.document.close();
    }
  }
};
