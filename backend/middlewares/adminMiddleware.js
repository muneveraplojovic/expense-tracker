// Middleware koji proverava da li je ulogovani korisnik admin
// Mora da se koristi POSLE protect middleware-a
exports.adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({ message: "Access denied. Admins only." });
  }
};