import React from "react";
import { Timestamp } from "firebase/firestore";

// Sub-component for rendering details and tables
const LogDetailsTable = ({ log, renderValue }) => {
  if (log.details.items && Array.isArray(log.details.items)) {
    // --- VAT CALCULATION BLOCK ---
    const subtotal = log.details.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const VAT_RATE = 0.075; // Assuming a 7.5% VAT rate
    const vatAmount = subtotal * VAT_RATE;
    const grandTotal = subtotal + vatAmount;
    // ----------------------------

    return (
      <>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {log.details.items.map((item, idx) => (
              <tr key={idx}>
                <td>{item.name}</td>
                <td>{item.category}</td>
                <td>₦{item.price}</td>
                <td>{item.quantity}</td>
                <td>₦{(item.price * item.quantity).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            {/* 1. SUBTOTAL ROW */}
            <tr>
              <td
                colSpan={4}
                style={{
                  textAlign: "right",
                  padding: "4px",
                  borderTop: "1px solid #333",
                }}
              >
                **Subtotal**
              </td>
              <td
                style={{
                  fontWeight: "bold",
                  padding: "4px",
                  borderTop: "1px solid #333",
                }}
              >
                ₦{subtotal.toFixed(2)}
              </td>
            </tr>
            {/* 2. VAT ROW */}
            <tr>
              <td colSpan={4} style={{ textAlign: "right", padding: "4px" }}>
                **VAT (7.5%)**
              </td>
              <td style={{ fontWeight: "bold", padding: "4px" }}>
                ₦{vatAmount.toFixed(2)}
              </td>
            </tr>
            {/* 3. GRAND TOTAL ROW */}
            <tr>
              <td
                colSpan={4}
                style={{
                  textAlign: "right",
                  padding: "4px",
                  borderTop: "2px solid #333",
                }}
              >
                **GRAND TOTAL**
              </td>
              <td
                style={{
                  fontWeight: "bold",
                  padding: "4px",
                  borderTop: "2px solid #333",
                }}
              >
                ₦{grandTotal.toFixed(2)}
              </td>
            </tr>
          </tfoot>
        </table>
      </>
    );
  } else if (log.action.toLowerCase().includes("edited")) {
    return (
      <>
        <p>
          <strong>Changes:</strong>
        </p>
        {Object.keys(log.details.old || {}).map((key) => {
          const oldVal = renderValue(log.details.old[key]);
          const newVal = renderValue(log.details.new[key]);
          return (
            <p key={key}>
              {key}: {oldVal} → {newVal}
            </p>
          );
        })}
      </>
    );
  } else {
    return (
      <>
        <p>
          <strong>Details:</strong>
        </p>
        {Object.keys(log.details).map((key) => (
          <p key={key}>
            {key}: {renderValue(log.details[key])}
          </p>
        ))}
      </>
    );
  }
};

const ActivityLogView = ({
  filterStartDate,
  setFilterStartDate,
  filterEndDate,
  setFilterEndDate,
  filterType,
  setFilterType,
  filteredLogs,
  searchTerm,
  setSearchTerm,
  filterRole,
  setFilterRole,
  sortOption,
  setSortOption,
  expandedLog,
  setExpandedLog,
  getColor,
  renderValue,
  handlePrint,
}) => {
  return (
    <div className="container">
      <h2>System Activity Log</h2>

      <div className="filters">
        <input
          type="text"
          placeholder="Search by action..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select
          onChange={(e) => setFilterType(e.target.value)}
          value={filterType}
        >
          <option value="">Select Action</option>
          <option value="Sales">Sales</option>
          <option value="Edited">Edited</option>
          <option value="Deleted">Deleted</option>
          <option value="Added">Added</option>
        </select>
        <input
          type="date"
          value={filterStartDate}
          onChange={(e) => setFilterStartDate(e.target.value)}
          placeholder="Start Date"
          title="Filter Start Date"
        />
        <input
          type="date"
          value={filterEndDate}
          onChange={(e) => setFilterEndDate(e.target.value)}
          placeholder="End Date"
          title="Filter End Date"
        />
        <select
          onChange={(e) => setFilterRole(e.target.value)}
          value={filterRole}
        >
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="manager">Manager</option>
          <option value="employee">Employee</option>
        </select>
        <select
          onChange={(e) => setSortOption(e.target.value)}
          value={sortOption}
        >
          <option value="latest">Latest</option>
          <option value="oldest">Oldest</option>
          <option value="a-z">User A-Z</option>
          <option value="z-a">User Z-A</option>
        </select>
      </div>

      {filteredLogs.length === 0 ? (
        <p>No activities found.</p>
      ) : (
        filteredLogs.map((log) => {
          const isExpanded = expandedLog === log.id;
          return (
            <div
              key={log.id}
              className="log-card"
              style={{
                backgroundColor: getColor(log.action),
                cursor: "pointer",
                marginBottom: "10px",
              }}
            >
              <div
                className="log-header"
                onClick={() => setExpandedLog(isExpanded ? null : log.id)}
                style={{ padding: "10px" }}
              >
                <strong>{log.action}</strong>
                <span style={{ display: "block", marginTop: "4px" }}>
                  By: {log.user} ({log.role}) <br />
                  {log.timestamp instanceof Timestamp
                    ? log.timestamp.toDate().toLocaleString()
                    : "Unknown time"}
                </span>
              </div>

              {isExpanded && log.details && (
                <div
                  className="log-details"
                  style={{ padding: "10px", borderTop: "1px solid #ccc" }}
                >
                  <LogDetailsTable log={log} renderValue={renderValue} />

                  <button
                    onClick={() => handlePrint(log)}
                    className="activityLog-btn"
                    style={{ marginTop: "10px" }}
                  >
                    Print
                  </button>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
};

export default ActivityLogView;
