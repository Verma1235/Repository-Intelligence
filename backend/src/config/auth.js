
import "dotenv/config";

const JWT_SECRET = process.env.AUTH_JWT_SECRET;
const JWT_EXPIRES_IN = process.env.AUTH_JWT_EXPIRES_IN || "7d";

const AUTH_COOKIE_NAME =
  process.env.AUTH_COOKIE_NAME || "ri_auth_token";

if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error(
    "AUTH_JWT_SECRET is missing or too short. Use a secret of at least 32 characters."
  );
}

const isProduction = process.env.NODE_ENV === "production";

export const authConfig = {
  jwtSecret: JWT_SECRET,
  jwtExpiresIn: JWT_EXPIRES_IN,
  cookieName: AUTH_COOKIE_NAME,

  cookieOptions: {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  },
};
