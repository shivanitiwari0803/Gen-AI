import userModel from "../models/user.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { sendEmail } from "../services/mail.service.js";

//register controller
export async function register(req, res) {
  const { username, email, password } = req.body;

  const isUserAlreadyExists = await userModel.findOne({
    $or: [{ email }, { username }],
  });

  if (isUserAlreadyExists) {
    return res.status(400).json({
      message: "user already exists",
      success: false,
    });
  }

  const user = await userModel.create({ username, email, password });

  const emailVerificationToken = jwt.sign(
    {
      email: user.email,
    },
    process.env.JWT_SECRET,
  );

  await sendEmail({
    to: email,
    subject: "Welcome to perplexity !!",
    html: `
      <h1>Hi ${username},</h1>
      <p>Thank you for registering at perplexity. We're excited to have you on board!</p>
      <p><a href="http://localhost:3000/api/verify-email?token=${emailVerificationToken}">Verify your email</a></p>
      <p>Best Regards,<br>The perplexity Team</p>
    `,
  });

  res.status(201).json({
    message: "User registered successfully",
    success: true,
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
    },
  });
}

//verify email controller
export async function verifyEmail(req, res) {
  const { token } = req.query;

  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  const user = await userModel.findOne({ email: decoded.email });

  if (!user) {
    return res.status(400).json({
      message: "Invalid Token",
      success: false,
      err: "user not found",
    });
  }

  user.isVerified = true;

  await user.save();

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Email Verified</title>
        <style>
          body { font-family: Arial, sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background: #f5f5f5; }
          .container { background: white; padding: 40px; border-radius: 8px; text-align: center; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          h1 { color: #333; }
          p { color: #666; margin: 20px 0; }
          .redirect-msg { font-size: 14px; color: #999; }
        </style>
        <meta http-equiv="refresh" content="3;url=http://localhost:3000/login">
      </head>
      <body>
        <div class="container">
          <h1>✓ Email Verified!</h1>
          <p>Thank you for verifying your email.</p>
          <p class="redirect-msg">Redirecting to login in 3 seconds...</p>
        </div>
      </body>
    </html>
  `;
  res.send(html);
}

//login controller
export async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Email and password are required",
      success: false,
    });
  }

  const user = await userModel.findOne({ email });

  if (!user) {
    return res.status(400).json({
      message: "Invalid email or password",
      success: false,
    });
  }

  const isPasswordCorrect = await bcrypt.compare(password, user.password);

  if (!isPasswordCorrect) {
    return res.status(400).json({
      message: "Invalid email or password",
      success: false,
    });
  }

  if (!user.isVerified) {
    return res.status(400).json({
      message: "Please verify your email first",
      success: false,
    });
  }

  const token = jwt.sign(
    { id: user._id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );

  res.cookie("token", token);

  res.status(200).json({
    message: "Login successful",
    success: true,
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
    },
  });
}

//get me controller
export async function getMe(req, res) {
  const user = await userModel.findById(req.user.id);

  if (!user) {
    return res.status(404).json({
      message: "User not found",
      success: false,
    });
  }

  res.status(200).json({
    message: "User fetched successfully",
    success: true,
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
    },
  });
}
