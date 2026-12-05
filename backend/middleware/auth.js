const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { asyncHandler, AppError } = require("./errorHandler");

const signToken = (userId) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not set. Add it to your .env file.");
  }
  return jwt.sign({ id: userId }, secret, { expiresIn: "7d" });
};

const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.split(" ")[1] : null;

  if (!token) {
    throw new AppError("Please sign in to continue", 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new AppError("Invalid or expired token. Please sign in again.", 401);
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    throw new AppError("User not found", 401);
  }

  req.user = user;
  next();
});

const toAuthUser = (user) => ({
  id: user._id,
  _id: user._id,
  name: user.name,
  email: user.email,
});

module.exports = { signToken, protect, toAuthUser };
