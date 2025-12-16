// ActivityLogContainer.jsx - COMPLETE UPDATED CODE

import React, { useEffect, useState, useMemo } from "react";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  Timestamp,
} from "firebase/firestore";
import { db } from "../../firebase"; // 👈 Ensure this path to firebase.js is correct
import ActivityLogView from "./ActivityLogView";
import { getColor, renderValue, handlePrint } from "./ActivityLogHelpers";

// Helper to determine the type of the log (reused from previous step)
const getLogType = (log) => {
  const action = log.action?.toLowerCase() || "";
  if (action.includes("sale") || action.includes("checkout")) {
    return "Sales";
  }
  if (action.includes("edited") || action.includes("updated")) {
    return "Edited";
  }
  if (action.includes("deleted") || action.includes("removed")) {
    return "Deleted";
  }
  if (
    action.includes("added") ||
    action.includes("created") ||
    action.includes("new")
  ) {
    return "Added";
  }
  return "Other"; // Catch-all type
};

const ActivityLogContainer = ({ user, darkMode }) => {
  const [logs, setLogs] = useState([]);
  const [expandedLog, setExpandedLog] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState("latest");
  const [filterRole, setFilterRole] = useState("");
  const [filterType, setFilterType] = useState("");

  // ⭐️ NEW STATE FOR DATE RANGE FILTERING ⭐️
  const [filterStartDate, setFilterStartDate] = useState(""); // Stores date string (YYYY-MM-DD)
  const [filterEndDate, setFilterEndDate] = useState(""); // Stores date string (YYYY-MM-DD)
  // ----------------------------------------

  // DATA FETCHING (EFFECT)
  useEffect(() => {
    if (!user || user.role !== "admin") return;
    const q = query(
      collection(db, "activityLogs"),
      orderBy("timestamp", "desc")
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const logList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setLogs(logList);
    });
    return () => unsubscribe();
  }, [user]);

  // FILTERING & SORTING LOGIC (MEMOIZED)
  const filteredLogs = useMemo(() => {
    // Convert filter dates to milliseconds for comparison
    const startMs = filterStartDate ? new Date(filterStartDate).getTime() : 0;

    // End date is set to the end of the day (23:59:59.999) for inclusive filtering
    const endMs = filterEndDate
      ? new Date(filterEndDate + "T23:59:59.999").getTime()
      : Infinity;

    return logs
      .filter((log) => {
        // 1. Filter by Search Term (Action)
        const matchesSearch = log.action
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase());

        // 2. Filter by User Role
        const matchesRole = filterRole ? log.role === filterRole : true;

        // 3. Filter by Log Type
        const matchesType = filterType ? getLogType(log) === filterType : true;

        // ⭐️ 4. Filter by Date Range (NEW) ⭐️
        const logTimestampMs =
          log.timestamp instanceof Timestamp
            ? log.timestamp.toDate().getTime()
            : 0; // Fallback for invalid timestamp

        const matchesDateRange =
          logTimestampMs >= startMs && logTimestampMs <= endMs;
        // ----------------------------------

        return matchesSearch && matchesRole && matchesType && matchesDateRange;
      })
      .sort((a, b) => {
        switch (sortOption) {
          case "a-z":
            return a.user.localeCompare(b.user);
          case "z-a":
            return b.user.localeCompare(a.user);
          case "oldest":
            return a.timestamp?.seconds - b.timestamp?.seconds;
          case "latest":
          default:
            return b.timestamp?.seconds - a.timestamp?.seconds;
        }
      });
  }, [
    logs,
    searchTerm,
    filterRole,
    sortOption,
    filterType,
    filterStartDate,
    filterEndDate,
  ]); // ⭐️ ADDED new dependencies ⭐️

  // ACCESS CHECK
  if (!user || user.role !== "admin") {
    return (
      <div className="container">
        <h2>Access Denied</h2>
        <p>You do not have permission to view this page.</p>
      </div>
    );
  }

  return (
    <ActivityLogView
      filteredLogs={filteredLogs}
      searchTerm={searchTerm}
      setSearchTerm={setSearchTerm}
      filterRole={filterRole}
      setFilterRole={setFilterRole}
      filterType={filterType}
      setFilterType={setFilterType}
      // ⭐️ PASS NEW PROPS TO VIEW COMPONENT ⭐️
      filterStartDate={filterStartDate}
      setFilterStartDate={setFilterStartDate}
      filterEndDate={filterEndDate}
      setFilterEndDate={setFilterEndDate}
      // ----------------------------------------
      sortOption={sortOption}
      setSortOption={setSortOption}
      expandedLog={expandedLog}
      setExpandedLog={setExpandedLog}
      // Pass helpers/handlers as props
      getColor={getColor}
      renderValue={renderValue}
      handlePrint={handlePrint}
      darkMode={darkMode} // Keeping this prop for consistency if the parent passes it
    />
  );
};

export default ActivityLogContainer;
