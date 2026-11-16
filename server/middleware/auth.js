const jwt = require("jsonwebtoken");

// Middleware to authenticate user using JWT
// It inspects the "Authorization" header formatted as: "Bearer <token>"
function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Access denied. No token provided." });
  }

  jwt.verify(
    token,
    process.env.JWT_SECRET || "fallback_secret",
    (err, user) => {
      if (err) {
        return res.status(403).json({ error: "Invalid or expired token." });
      }
      req.user = user; // { id, email, role }
      next();
    }
  );
}

// Middleware to restrict access to admin users only
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ error: "Admin access required." });
  }
  next();
}

module.exports = {
  authenticateToken,
  requireAdmin,
};
