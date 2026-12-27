const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      const error = new Error("Authorization header missing");
      error.statusCode = 401;
      return next(error);
    }

    const parts = authHeader.trim().split(/\s+/);

    if (parts.length !== 2 || parts[0] !== "Bearer") {
      const error = new Error("Invalid authorization header format");
      error.statusCode = 401;
      return next(error);
    }

    const token = parts[1];

    if (!process.env.JWT_SECRET) {
      throw new Error("jwt secret is not configured");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (
      typeof decoded !== "object" ||
      typeof decoded.sub !== "string" ||
      !mongoose.isObjectIdOrHexString(decoded.sub)
    ) {
      const error = new Error("Invalid token identity");
      error.statusCode = 401;
      return next(error);
    }

    const user = await User.findById(decoded.sub)
      .select("_id role status");

    if (!user) {
      const error = new Error("User no longer exists");
      error.statusCode = 401;
      return next(error);
    }

    if (user.status !== "active") {
      const error = new Error("Account is suspended");
      error.statusCode = 403;
      return next(error);
    }

    req.user = {
      id: user._id.toString(),
      role: user.role,
    };

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = authenticate;