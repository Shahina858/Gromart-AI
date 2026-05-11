/**
 * Role-based access control middleware
 * Normalizes roles to avoid casing issues
 */

const roleMiddleware = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          message: "Unauthorized: please login",
        });
      }

      // 🔥 Normalize role (VERY IMPORTANT)
      const userRole = String(req.user.role || "").toLowerCase();
      const normalizedAllowedRoles = allowedRoles.map(r =>
        String(r).toLowerCase()
      );

      // ❌ Role missing
      if (!userRole) {
        return res.status(403).json({
          message: "Access denied: role not assigned",
        });
      }

      // ❌ Role not allowed
      if (!normalizedAllowedRoles.includes(userRole)) {
        return res.status(403).json({
          message: "Access denied: insufficient permissions",
        });
      }

      // ❌ Store manager must have storeId
      if (userRole === "Storemanager" && !req.user.storeId) {
        return res.status(403).json({
          message: "Access denied: store not assigned",
        });
      }

      next();
    } catch (error) {
      console.error("RoleMiddleware Error:", error);
      return res.status(500).json({
        message: "Authorization failed",
      });
    }
  };
};

export default roleMiddleware;
