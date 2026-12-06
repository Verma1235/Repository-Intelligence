
import prisma from "../config/prisma.js";
import { authConfig } from "../config/auth.js";

import {
  hashPassword,
  comparePassword,
  generateAuthToken,
} from "../utils/auth.utils.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const setAuthCookie = (res, token) => {
  res.cookie(authConfig.cookieName, token, {
    ...authConfig.cookieOptions,
  });
};

const getSafeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
});

/**
 * POST /api/auth/register
 */
export const registerUser = async (req, res) => {
  const { name, email, password } = req.body || {};

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return res.status(400).json({
      success: false,
      message: "Name, email and password are required.",
    });
  }

  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  if (normalizedName.length > 100) {
    return res.status(400).json({
      success: false,
      message: "Name cannot exceed 100 characters.",
    });
  }

  if (
    normalizedEmail.length > 254 ||
    !EMAIL_REGEX.test(normalizedEmail)
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid email address.",
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      success: false,
      message: "Password must contain at least 8 characters.",
    });
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({
      success: false,
      message: "Password is too long.",
    });
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: { id: true },
  });

  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: "An account with this email already exists.",
    });
  }

  const hashedPassword = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      name: normalizedName,
      email: normalizedEmail,
      password: hashedPassword,
    },
  });

  const token = generateAuthToken(user.id);
  setAuthCookie(res, token);

  return res.status(201).json({
    success: true,
    message: "Account created successfully.",
    user: getSafeUser(user),
  });
};

/**
 * POST /api/auth/login
 */
export const loginUser = async (req, res) => {
  const { email, password } = req.body || {};

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required.",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (
    normalizedEmail.length > 254 ||
    !EMAIL_REGEX.test(normalizedEmail)
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid email address.",
    });
  }

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password.",
    });
  }

  const passwordMatches = await comparePassword(
    password,
    user.password
  );

  if (!passwordMatches) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password.",
    });
  }

  const token = generateAuthToken(user.id);
  setAuthCookie(res, token);

  return res.status(200).json({
    success: true,
    message: "Login successful.",
    user: getSafeUser(user),
  });
};

/**
 * GET /api/auth/me
 * Requires authenticateUser middleware.
 */
export const getCurrentUser = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
};

/**
 * POST /api/auth/logout
 */
export const logoutUser = async (req, res) => {
  res.clearCookie(authConfig.cookieName, {
    httpOnly: authConfig.cookieOptions.httpOnly,
    secure: authConfig.cookieOptions.secure,
    sameSite: authConfig.cookieOptions.sameSite,
    path: authConfig.cookieOptions.path,
  });

  return res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
};
