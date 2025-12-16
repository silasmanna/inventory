// src/components/ReportDashboard.jsx

import React, { useState, useEffect } from "react";
import { aggregateDailySales } from "../utils/reportAggregator";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import "./ReportDashboard.css";

const daysOptions = [
  { label: "Last 7 Days", value: 7 },
  { label: "Last 15 Days", value: 15 },
  { label: "Last 30 Days", value: 30 },
  { label: "Last 60 Days", value: 60 },
];

const ReportDashboard = ({ darkMode }) => {
  const [dailyData, setDailyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [daysToReport, setDaysToReport] = useState(30);

  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      try {
        const data = await aggregateDailySales(daysToReport);
        setDailyData(data);
      } catch (error) {
        console.error("Error fetching sales reports:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, [daysToReport]);

  if (loading)
    return <div className="loading-message">Loading Sales Reports...</div>;
  if (dailyData.length === 0)
    return (
      <div className="no-data-message">
                No sales data found for the selected period.      
      </div>
    );

  const totalRevenue = dailyData.reduce((sum, day) => sum + day.totalSales, 0);
  const totalTransactions = dailyData.reduce(
    (sum, day) => sum + day.transactionCount,
    0
  ); // Helper function for Naira formatting

  const formatNaira = (value) => `₦${value.toFixed(2)}`;

  return (
    <div className={`report-dashboard ${darkMode ? "dark" : "light"}`}>
           
      <div className="dashboard-header-controls">
                <h2 className="dashboard-title">💸 Sales Revenue Dashboard</h2> 
             
        <div className="control-group">
                    <label htmlFor="days-select">View:</label>         
          <select
            id="days-select"
            value={daysToReport}
            onChange={(e) => setDaysToReport(Number(e.target.value))}
            className="select-control"
          >
                       
            {daysOptions.map((option) => (
              <option key={option.value} value={option.value}>
                                {option.label}             
              </option>
            ))}
                     
          </select>
                 
        </div>
             
      </div>
            {/* Summary Cards */}     
      <div className="summary-cards">
               
        <div className="card revenue-card">
                    <h3>Total Revenue ({daysToReport} days)</h3>         
          <p className="big-number">{formatNaira(totalRevenue)}</p>       
        </div>
               
        <div className="card transactions-card">
                    <h3>Total Transactions</h3>         
          <p className="big-number">{totalTransactions}</p>       
        </div>
             
      </div>
            {/* Chart Section */}     
      <div className="chart-container">
                <h3>Daily Revenue Trend</h3>       
        <ResponsiveContainer width="100%" height={350}>
                   
          <BarChart
            data={dailyData}
            margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
          >
                       
            <CartesianGrid
              strokeDasharray="3 3"
              stroke={darkMode ? "#444" : "#e0e0e0"}
            />
                       
            <XAxis dataKey="date" stroke={darkMode ? "#ccc" : "#333"} />
                        <YAxis stroke={darkMode ? "#ccc" : "#333"} />
                       
            <Tooltip
              contentStyle={{
                backgroundColor: darkMode ? "#333" : "#fff",
                border: "1px solid #ccc",
                color: darkMode ? "#f4f4f4" : "#333",
              }}
              formatter={(value, name) => [formatNaira(value), "Revenue"]}
            />
                       
            <Bar
              dataKey="totalSales"
              fill="#00bcd4"
              name="Revenue"
              radius={[10, 10, 0, 0]}
            />
                     
          </BarChart>
                 
        </ResponsiveContainer>
             
      </div>
            {/* Detailed List Section */}     
      <div className="details-list">
                <h3>Daily Breakdown</h3>       
        <div className="list-header">
                    <span>Date</span>          <span>Sales Count</span>         
          <span>Revenue</span>       
        </div>
               
        {dailyData.map((day) => (
          <div key={day.date} className="list-item">
                        <span className="item-date">{day.date}</span>           
            <span className="item-count">{day.transactionCount}</span>         
             <span className="item-revenue">{formatNaira(day.totalSales)}</span>
                     
          </div>
        ))}
             
      </div>
         
    </div>
  );
};

export default ReportDashboard;
