const crypto = require("crypto");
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

function hashResetCode(code) {
  return crypto.createHash("sha256").update(String(code).trim()).digest("hex");
}

async function sendResetEmail(toEmail, userName, code) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || typeof fetch !== "function") {
    return false;
  }

  const fromAddress =
    process.env.RESEND_FROM || "Money Matrix <onboarding@resend.dev>";

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromAddress,
      to: [toEmail],
      subject: "Your Money Matrix password reset code",
      html: `
        <div style="font-family:system-ui,sans-serif;max-width:480px;margin:0 auto;padding:24px;background:#1b161a;color:#f6f2f4;border-radius:16px;">
          <h2 style="margin:0 0 12px;color:#c8a2b8;">Money Matrix</h2>
          <p style="margin:0 0 16px;">Hi ${userName || "there"},</p>
          <p style="margin:0 0 16px;">Use the 6-digit verification code below to reset your password. This code expires in 15 minutes.</p>
          <div style="font-size:28px;font-weight:700;letter-spacing:6px;padding:14px 20px;background:#0e0c0e;border:1px solid rgba(200,162,184,0.35);border-radius:12px;text-align:center;color:#f6f2f4;margin-bottom:16px;">
            ${code}
          </div>
          <p style="margin:0;font-size:12px;color:#968d93;">If you did not request a password reset, you can safely ignore this email.</p>
        </div>
      `,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Email delivery failed: ${errText}`);
  }
  return true;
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

// FORGOT PASSWORD — generates a 6-digit OTP stored hashed in MongoDB
exports.forgotPassword = async (req, res) => {
  try {
    const rawEmail = req.body.email;
    if (!rawEmail || !String(rawEmail).trim()) {
      return res.status(400).json({ message: "Email address is required." });
    }

    const email = String(rawEmail).trim().toLowerCase();
    const user = await User.findOne({
      email: { $in: [email, String(rawEmail).trim()] },
    });

    if (!user) {
      return res.status(404).json({ message: "No account found with this email address." });
    }

    const code = String(crypto.randomInt(100000, 1000000));
    user.resetPasswordTokenHash = hashResetCode(code);
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    if (process.env.RESEND_API_KEY) {
      await sendResetEmail(user.email, user.name, code);
      return res.json({
        success: true,
        delivery: "email",
        message: "A 6-digit reset code has been sent to your email.",
      });
    }

    if (process.env.NODE_ENV === "production") {
      user.resetPasswordTokenHash = null;
      user.resetPasswordExpires = null;
      await user.save();
      return res.status(503).json({
        message:
          "Email delivery is not configured on the server yet. Add RESEND_API_KEY in server environment variables to send reset emails.",
      });
    }

    // Local development fallback when no email key is configured
    console.log(`[forgotPassword] Reset code for ${user.email}: ${code}`);
    return res.json({
      success: true,
      delivery: "preview",
      previewCode: code,
      message: "Reset code generated (local dev mode).",
    });
  } catch (err) {
    console.error("[forgotPassword]", err.message);
    return res.status(500).json({ message: "Failed to initiate password reset." });
  }
};

// RESET PASSWORD — verifies 6-digit OTP + expiry and updates password
exports.resetPassword = async (req, res) => {
  try {
    const { email: rawEmail, code, newPassword } = req.body;

    if (!rawEmail || !code || !newPassword) {
      return res.status(400).json({
        message: "Email, 6-digit reset code, and new password are required.",
      });
    }

    if (String(newPassword).length < 6) {
      return res.status(400).json({
        message: "New password must be at least 6 characters.",
      });
    }

    const email = String(rawEmail).trim().toLowerCase();
    const tokenHash = hashResetCode(code);

    const user = await User.findOne({
      email: { $in: [email, String(rawEmail).trim()] },
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({
        message: "Invalid or expired reset code. Please request a new one.",
      });
    }

    user.password = await bcrypt.hash(String(newPassword).trim(), 10);
    user.resetPasswordTokenHash = null;
    user.resetPasswordExpires = null;
    await user.save();

    const token = signToken(user);

    return res.json({
      success: true,
      message: "Password updated successfully.",
      token,
      user: serializeUser(user),
    });
  } catch (err) {
    console.error("[resetPassword]", err.message);
    return res.status(500).json({ message: "Failed to reset password." });
  }
};

// CHANGE PASSWORD (authenticated Settings flow)
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Current password and new password are required.",
      });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({
        message: "New password must be at least 6 characters.",
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const isMatch = await bcrypt.compare(String(currentPassword), user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect." });
    }

    user.password = await bcrypt.hash(String(newPassword).trim(), 10);
    await user.save();

    return res.json({ success: true, message: "Password changed successfully." });
  } catch (err) {
    console.error("[changePassword]", err.message);
    return res.status(500).json({ message: "Failed to change password." });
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
