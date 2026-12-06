
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { authConfig } from "../config/auth.js";

const BCRYPT_SALT_ROUNDS = 12;
const MAX_PASSWORD_BYTES = 72;

/**
 * Hash a user's password before database storage.
 */
export const hashPassword = async (password) => {
  if (typeof password !== "string" || password.length === 0) {
    throw new Error("A valid password is required.");
  }

  if (Buffer.byteLength(password, "utf8") > MAX_PASSWORD_BYTES) {
    throw new Error("Password cannot exceed 72 bytes.");
  }

  return bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
};

/**
 * Compare a login password with its stored hash.
 */
export const comparePassword = async (password, hashedPassword) => {
  if (
    typeof password !== "string" ||
    typeof hashedPassword !== "string"
  ) {
    return false;
  }

  if (Buffer.byteLength(password, "utf8") > MAX_PASSWORD_BYTES) {
    return false;
  }

  return bcrypt.compare(password, hashedPassword);
};

/**
 * Generate a signed JWT for an authenticated user.
 */
export const generateAuthToken = (userId) => {
  if (typeof userId !== "string" || !userId.trim()) {
    throw new Error("A valid user ID is required.");
  }

  return jwt.sign(
    {},
    authConfig.jwtSecret,
    {
      algorithm: "HS256",
      subject: userId,
      expiresIn: authConfig.jwtExpiresIn,
    }
  );
};

/**
 * Verify a JWT and extract its user ID.
 */
export const verifyAuthToken = (token) => {
  if (typeof token !== "string" || !token.trim()) {
    throw new Error("Authentication token is required.");
  }

  const decoded = jwt.verify(token, authConfig.jwtSecret, {
    algorithms: ["HS256"],
  });

  if (
    typeof decoded === "string" ||
    typeof decoded.sub !== "string" ||
    !decoded.sub
  ) {
    throw new Error("Invalid authentication token payload.");
  }

  return {
    userId: decoded.sub,
  };
};
