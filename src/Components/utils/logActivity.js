import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../../firebase";

/**
 * Logs a user action to the activityLogs collection
 * @param {Object} user - The logged-in user (must have username and role)
 * @param {string} action - Description of what happened (e.g., "Deleted product")
 * @param {Object} [details] - Optional extra info (e.g., { name, price, category })
 */
export const logActivity = async (user, action, details = {}) => {
  try {
    if (!user) return;

    await addDoc(collection(db, "activityLogs"), {
      user: user.username || "Unknown",
      role: user.role || "Unknown",
      action,
      details,
      timestamp: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error logging activity:", error);
  }
};
