
import "dotenv/config";

import prisma from "./src/config/prisma.js";

const BASE_URL = "http://localhost:5000/api/auth";

const testUser = {
  name: "Authentication Test User",
  email: `auth-test-${Date.now()}@example.com`,
  password: "TestPassword@123",
};

let cookie = null;
let testPassed = false;

const assert = (condition, message) => {
  if (!condition) {
    throw new Error(`TEST FAILED: ${message}`);
  }

  console.log(`PASS: ${message}`);
};

const extractCookie = (response) => {
  const setCookies = response.headers.getSetCookie();

  const authCookie = setCookies.find((value) =>
    value.startsWith("ri_auth_token=")
  );

  if (!authCookie) {
    return null;
  }

  return authCookie.split(";")[0];
};

const apiRequest = async (endpoint, options = {}) => {
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (cookie) {
    headers.Cookie = cookie;
  }

  return fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });
};

const parseResponse = async (response) => {
  return response.json();
};

try {
  console.log("\n==================================");
  console.log(" REPOSITORY INTELLIGENCE");
  console.log(" AUTHENTICATION INTEGRATION TEST");
  console.log("==================================\n");

  // 1. Registration
  console.log("1. Testing registration...");

  const registerResponse = await apiRequest("/register", {
    method: "POST",
    body: JSON.stringify(testUser),
  });

  const registerData = await parseResponse(registerResponse);

  assert(
    registerResponse.status === 201,
    "User registration returns HTTP 201"
  );

  assert(
    registerData.user?.email === testUser.email,
    "Registered user email is correct"
  );

  assert(
    !("password" in registerData.user),
    "Password is not exposed in registration response"
  );

  cookie = extractCookie(registerResponse);

  assert(
    Boolean(cookie),
    "HTTP-only authentication cookie is issued"
  );

  // 2. Protected profile
  console.log("\n2. Testing protected profile...");

  const profileResponse = await apiRequest("/me");
  const profileData = await parseResponse(profileResponse);

  assert(
    profileResponse.status === 200,
    "Authenticated user can access /me"
  );

  assert(
    profileData.user?.email === testUser.email,
    "Profile belongs to the authenticated user"
  );

  // 3. Logout
  console.log("\n3. Testing logout...");

  const logoutResponse = await apiRequest("/logout", {
    method: "POST",
  });

  const logoutData = await parseResponse(logoutResponse);

  assert(
    logoutResponse.status === 200,
    "Logout returns HTTP 200"
  );

  assert(
    logoutData.success === true,
    "Logout confirmation received"
  );

  cookie = null;

  // 4. Verify protected endpoint rejects logged-out request
  console.log("\n4. Testing unauthenticated access...");

  const unauthorizedResponse = await apiRequest("/me");

  assert(
    unauthorizedResponse.status === 401,
    "Protected endpoint rejects requests without a cookie"
  );

  // 5. Login
  console.log("\n5. Testing login...");

  const loginResponse = await apiRequest("/login", {
    method: "POST",
    body: JSON.stringify({
      email: testUser.email,
      password: testUser.password,
    }),
  });

  const loginData = await parseResponse(loginResponse);

  assert(
    loginResponse.status === 200,
    "Login returns HTTP 200"
  );

  assert(
    loginData.user?.email === testUser.email,
    "Login returns the correct user"
  );

  cookie = extractCookie(loginResponse);

  assert(
    Boolean(cookie),
    "Login issues a new authentication cookie"
  );

  // 6. Verify profile after login
  console.log("\n6. Testing profile after login...");

  const secondProfileResponse = await apiRequest("/me");
  const secondProfileData = await parseResponse(
    secondProfileResponse
  );

  assert(
    secondProfileResponse.status === 200,
    "Profile works after login"
  );

  assert(
    secondProfileData.user?.email === testUser.email,
    "Profile returns the correct logged-in user"
  );

  testPassed = true;

} catch (error) {
  console.error("\nAUTHENTICATION TEST FAILED:");
  console.error(error.message);

} finally {
  // Remove temporary test account
  try {
    await prisma.user.deleteMany({
      where: {
        email: testUser.email,
      },
    });

    console.log("\nTemporary test user cleaned up.");
  } catch (cleanupError) {
    console.error(
      "Test cleanup failed:",
      cleanupError.message
    );
  }

  await prisma.$disconnect();

  console.log("\n==================================");

  if (testPassed) {
    console.log(" SUCCESS: AUTHENTICATION TEST PASSED");
  } else {
    console.log(" AUTHENTICATION TEST FAILED");
    process.exitCode = 1;
  }

  console.log("==================================\n");
}
