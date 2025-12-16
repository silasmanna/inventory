// src/utils/reportAggregator.js
import {
  collection,
  query,
  where,
  getDocs,
  getFirestore,
} from "firebase/firestore";

// Function now accepts the number of days as a parameter
export const aggregateDailySales = async (daysToReport = 30) => {
  const db = getFirestore();

  // 💡 CHANGE 5: Use the passed parameter (defaults to 30)
  // const daysToReport = 60; // REMOVE THE HARDCODED VARIABLE

  const startDate = new Date();
  // Calculate the start date based on the dynamic daysToReport value
  startDate.setDate(startDate.getDate() - daysToReport);

  // 1. QUERY: Fetch only the logs starting from the calculated startDate.
  const q = query(
    collection(db, "activityLogs"),
    where("timestamp", ">=", startDate)
  );

  const snapshot = await getDocs(q);
  const dailyReports = {};

  // 2. AGGREGATE: Process documents in the browser.
  snapshot.forEach((doc) => {
    const logEntry = doc.data();

    if (logEntry.action === "Sales Transaction") {
      const saleAmount = logEntry.details?.total;

      if (typeof saleAmount === "number" && saleAmount > 0) {
        const saleDate = logEntry.timestamp.toDate();
        const dateKey = saleDate.toISOString().substring(0, 10);

        if (!dailyReports[dateKey]) {
          dailyReports[dateKey] = {
            date: dateKey,
            totalSales: 0,
            transactionCount: 0,
          };
        }

        dailyReports[dateKey].totalSales += saleAmount;
        dailyReports[dateKey].transactionCount += 1;
      }
    }
  });

  // 3. SORT: Prepare for Recharts (Recharts expects an array of objects)
  return Object.values(dailyReports).sort((a, b) =>
    a.date.localeCompare(b.date)
  );
};
