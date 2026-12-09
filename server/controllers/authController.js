const User = require("../models/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

function signToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    currency: user.currency || "INR",
    monthlySavingsGoal: user.monthlySavingsGoal || 0,
  };
}

// LOGIN
exports.login = async (req, res) => {
  try {
    const rawEmail = req.body.email;
    const password = req.body.password;

    if (!rawEmail || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const email = String(rawEmail).trim().toLowerCase();
    // Support legacy accounts stored before email lowercasing
    const user = await User.findOne({
      email: { $in: [email, String(rawEmail).trim()] },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password." });
    }

    const token = signToken(user);

    return res.json({
      token,
      user: serializeUser(user),
    });
  } catch (err) {
    console.error("[login]", err.message);
    return res.status(500).json({ message: "Login failed. Please try again." });
  }
};

// REGISTER
exports.register = async (req, res) => {
  try {
    const { name, email: rawEmail, password } = req.body;

    if (!name || !String(name).trim() || !rawEmail || !password) {
      return res.status(400).json({ message: "Name, email, and password are required." });
    }

    if (String(password).length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters." });
    }

    const email = String(rawEmail).trim().toLowerCase();
    const existingUser = await User.findOne({
      email: { $in: [email, String(rawEmail).trim()] },
    });

    if (existingUser) {
      return res.status(400).json({ message: "An account with this email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name: String(name).trim(),
      email,
      password: hashedPassword,
    });

    await user.save();

    const token = signToken(user);

    return res.status(201).json({
      message: "User registered successfully",
      token,
      user: serializeUser(user),
    });
  } catch (err) {
    console.error("[register]", err.message);
    if (err.code === 11000) {
      return res.status(400).json({ message: "An account with this email already exists." });
    }
    return res.status(500).json({ message: "Registration failed. Please try again." });
  }
};

// GET CURRENT USER PROFILE
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    return res.json({ user: serializeUser(user) });
  } catch (err) {
    console.error("[getMe]", err.message);
    return res.status(500).json({ message: "Failed to load profile." });
  }
};

// UPDATE CURRENT USER PROFILE / PREFERENCES
exports.updateMe = async (req, res) => {
  try {
    const { name, monthlySavingsGoal, currency } = req.body;
    const updates = {};

    if (name !== undefined) {
      const trimmed = String(name).trim();
      if (!trimmed) {
        return res.status(400).json({ message: "Name cannot be empty." });
      }
      updates.name = trimmed;
    }

    if (monthlySavingsGoal !== undefined) {
      const goal = Number(monthlySavingsGoal);
      if (!Number.isFinite(goal) || goal < 0) {
        return res.status(400).json({ message: "Monthly savings goal must be 0 or greater." });
      }
      updates.monthlySavingsGoal = goal;
    }

    if (currency !== undefined && String(currency).trim()) {
      updates.currency = String(currency).trim().toUpperCase().slice(0, 6);
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.json({ user: serializeUser(user) });
  } catch (err) {
    console.error("[updateMe]", err.message);
    return res.status(500).json({ message: "Failed to update profile." });
  }
};
