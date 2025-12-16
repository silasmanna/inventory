// ActivityLogHelpers.js

import { Timestamp } from "firebase/firestore";

// Helper 1: Determine card color based on action type
export const getColor = (action) => {
  if (!action) return "";
  const lowerAction = action.toLowerCase();
  if (lowerAction.includes("deleted")) return "#f8d7da"; // red
  if (lowerAction.includes("sale")) return "#a6cde3"; // blue
  if (lowerAction.includes("added")) return "#d4edda"; // green
  if (lowerAction.includes("edited")) return "#fff3cd"; // yellow
  return "";
};

// Helper 2: Safely render complex values for display
export const renderValue = (value) => {
  if (value instanceof Timestamp) return value.toDate().toLocaleString();
  if (typeof value === "object" && value !== null) return JSON.stringify(value);
  return value;
};

// Helper 3: Recursive detail renderer for print (internal use only)
const renderDetailsForPrint = (details) => {
  if (!details || typeof details !== "object") return details;

  return Object.entries(details)
    .map(([key, value]) => {
      if (value instanceof Timestamp) {
        return `<p><strong>${key}:</strong> ${value
          .toDate()
          .toLocaleString()}</p>`;
      } else if (Array.isArray(value)) {
        const arrayHtml = value
          .map((v) =>
            typeof v === "object" && v !== null
              ? renderDetailsForPrint(v)
              : `<li>${v}</li>`
          )
          .join("");
        return `<p><strong>${key}:</strong></p><ul>${arrayHtml}</ul>`;
      } else if (typeof value === "object" && value !== null) {
        return `<p><strong>${key}:</strong></p>` + renderDetailsForPrint(value);
      } else {
        return `<p><strong>${key}:</strong> ${value}</p>`;
      }
    })
    .join("");
};

// Helper 4: Complex printing logic (includes VAT calculation)
export const handlePrint = (log) => {
  const printWindow = window.open("", "PRINT", "height=600,width=800");

  printWindow.document.write("<html><head><title>Activity Log</title>");
  printWindow.document.write(`
    <style>
      body { font-family: Arial, sans-serif; padding: 20px; }
      h1 { text-align: center; }
      table { width: 100%; border-collapse: collapse; margin-top: 20px; }
      th, td { border: 1px solid #333; padding: 8px; text-align: left; }
      th { background-color: #f2f2f2; }
      tfoot td { font-weight: bold; }
      p { margin: 4px 0; }
    </style>
  `);
  printWindow.document.write("</head><body>");
  printWindow.document.write(`<h1>${log.action}</h1>`);
  printWindow.document.write(`<p>User: ${log.user} (${log.role})</p>`);
  printWindow.document.write(
    `<p>Date: ${
      log.timestamp instanceof Timestamp
        ? log.timestamp.toDate().toLocaleString()
        : "Unknown"
    }</p>`
  );

  // SALES LOG: if items array exists
  if (log.details?.items && Array.isArray(log.details.items)) {
    // --- VAT CALCULATION BLOCK for PRINT ---
    let subtotal = 0;
    // Calculate total item cost (subtotal)
    log.details.items.forEach((item) => {
      subtotal += item.price * item.quantity;
    });

    const VAT_RATE = 0.075;
    const vatAmount = subtotal * VAT_RATE;
    const grandTotal = subtotal + vatAmount;
    // ---------------------------------------

    printWindow.document.write("<table>");
    printWindow.document.write(
      "<thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Quantity</th><th>Total</th></tr></thead>"
    );
    printWindow.document.write("<tbody>");
    log.details.items.forEach((item) => {
      const itemTotal = item.price * item.quantity;
      printWindow.document.write(`
        <tr>
          <td>${item.name}</td>
          <td>${item.category}</td>
          <td>₦${item.price}</td>
          <td>${item.quantity}</td>
          <td>₦${itemTotal.toFixed(2)}</td>
        </tr>
      `);
    });

    // --- UPDATED FOOTER FOR SUBTOTAL, VAT, and GRAND TOTAL ---
    printWindow.document.write("<tfoot>");

    // Subtotal Row
    printWindow.document.write(
      `<tr>
            <td colspan="4" style="text-align:right; border-top: 1px solid #333;">Subtotal</td>
            <td style="font-weight: bold; border-top: 1px solid #333;">₦${subtotal.toFixed(
              2
            )}</td>
        </tr>`
    );

    // VAT Row
    printWindow.document.write(
      `<tr>
            <td colspan="4" style="text-align:right;">VAT (7.5%)</td>
            <td style="font-weight: bold;">₦${vatAmount.toFixed(2)}</td>
        </tr>`
    );

    // Grand Total Row
    printWindow.document.write(
      `<tr>
            <td colspan="4" style="text-align:right; border-top: 2px solid #333;">**GRAND TOTAL**</td>
            <td style="font-weight: bold; border-top: 2px solid #333;">₦${grandTotal.toFixed(
              2
            )}</td>
        </tr>`
    );

    printWindow.document.write("</tfoot>");
    printWindow.document.write("</tbody></table>");
  }
  // OTHER LOGS
  else if (log.details && typeof log.details === "object") {
    printWindow.document.write(renderDetailsForPrint(log.details));
  }
  // NO DETAILS
  else {
    printWindow.document.write("<p>No additional details</p>");
  }

  printWindow.document.write("</body></html>");
  printWindow.document.close();
  printWindow.print();
};
