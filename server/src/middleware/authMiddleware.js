import jwt from "jsonwebtoken";

function requireAuth(req, res, next) {
  // checks the request has a valid token, and figure out which user is making the request
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId; // attach the user ID to the req, so route can use it
    next(); // if valid token: req continues to actual route
  } catch (error) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

export { requireAuth };
