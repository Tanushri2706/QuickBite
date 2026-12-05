const User = require("../models/User");
const { asyncHandler, AppError } = require("../middleware/errorHandler");
const { signToken, toAuthUser } = require("../middleware/auth");

const signup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body || {};

  if (!name || !email || !password) {
    throw new AppError("Please provide name, email, and password", 400);
  }
  if (String(password).length < 6) {
    throw new AppError("Password must be at least 6 characters", 400);
  }

  const exists = await User.findOne({ email: String(email).toLowerCase().trim() });
  if (exists) {
    throw new AppError("This email is already registered. Please sign in.", 400);
  }

  const user = await User.create({ name, email, password });
  const token = signToken(user._id);

  res.status(201).json({
    success: true,
    token,
    data: toAuthUser(user),
  });
});

const signin = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    throw new AppError("Please provide email and password", 400);
  }

  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select("+password");
  if (!user || !(await user.matchPassword(password))) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = signToken(user._id);
  res.status(200).json({
    success: true,
    token,
    data: toAuthUser(user),
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, data: toAuthUser(req.user) });
});

module.exports = { signup, signin, getMe };
