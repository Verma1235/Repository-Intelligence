
import { apiGet, apiPost } from "@/lib/api";

const AUTH_ENDPOINT = "/auth";

export const authService = {
  /**
   * Register a new account.
   * Expected backend fields: name, email, password.
   */
  async register({ name, email, password }) {
    return apiPost(`${AUTH_ENDPOINT}/register`, {
      name,
      email,
      password,
    });
  },

  /**
   * Authenticate an existing account.
   */
  async login({ email, password }) {
    return apiPost(`${AUTH_ENDPOINT}/login`, {
      email,
      password,
    });
  },

  /**
   * Retrieve the currently authenticated user.
   * The browser automatically sends the HTTP-only cookie.
   */
  async getCurrentUser() {
    return apiGet(`${AUTH_ENDPOINT}/me`);
  },

  /**
   * End the current authentication session.
   */
  async logout() {
    return apiPost(`${AUTH_ENDPOINT}/logout`);
  },
};
