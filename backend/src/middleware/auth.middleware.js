
import prisma from "../config/prisma.js";
import { authConfig } from "../config/auth.js";
import { verifyAuthToken } from "../utils/auth.utils.js";

/**
 * Authenticate requests using the HTTP-only JWT cookie.
 */
export const authenticateUser = async (req, res, next) => {
  try {
    const token = req.cookies?.[authConfig.cookieName];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please log in.",
      });
    }

    // Verify JWT signature and expiration
    const decoded = verifyAuthToken(token);

    // Fetch the current user from the database
    const user = await prisma.user.findUnique({
      where: {
        id: decoded.userId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account no longer exists.",
      });
    }

    // Attach authenticated user to request
    req.user = user;

    next();
  } catch (error) {
    // Invalid, expired or malformed token
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication session.",
    });
  }
};
