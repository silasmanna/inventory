// src/utils/permissions.js

// Define role-based access rules in one place
const ROLE_PERMISSIONS = {
  admin: {
    canAdd: true,
    canEdit: true,
    canDelete: true,
    canView: true,
  },
  manager: {
    canAdd: true,
    canEdit: true,
    canDelete: false, // managers cannot delete products
    canView: true,
  },
  employee: {
    canAdd: false,
    canEdit: false,
    canDelete: false,
    canView: true,
  },
};

// Helper to get permission by action
export const canUser = (user, action) => {
  if (!user || !user.role) return false;
  const role = user.role.toLowerCase();
  return ROLE_PERMISSIONS[role]?.[action] || false;
};

// Optionally export full permissions (for debugging/UI)
export const getPermissions = (user) => {
  if (!user || !user.role) return {};
  return ROLE_PERMISSIONS[user.role.toLowerCase()] || {};
};
