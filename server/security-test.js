const assert = require("node:assert/strict");

const BASE_URL = "http://localhost:5000/api";
const CLIENT_URL = "http://localhost:5173";

let passed = 0;
let failed = 0;

const request = async (endpoint, options = {}) => {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  return {
    status: response.status,
    headers: response.headers,
    data: await response.json(),
  };
};

const test = async (name, operation) => {
  try {
    await operation();
    passed++;
    console.log(`[PASS] ${name}`);
  } catch (error) {
    failed++;
    console.log(`[FAIL] ${name}: ${error.message}`);
  }
};

const run = async () => {
  console.log("\n=== HTTP SECURITY HEADERS ===");

  const health = await request("/health");

  await test("API health check", async () => {
    assert.equal(health.status, 200);
    assert.equal(health.data.success, true);
  });

  await test("Express identification header removed", async () => {
    assert.equal(health.headers.has("x-powered-by"), false);
  });

  await test("Content Security Policy enabled", async () => {
    assert.ok(health.headers.has("content-security-policy"));
  });

  await test("MIME sniffing protection enabled", async () => {
    assert.equal(health.headers.get("x-content-type-options"), "nosniff");
  });

  await test("Clickjacking protection enabled", async () => {
    assert.ok(health.headers.has("x-frame-options"));
  });

  await test("Referrer policy enabled", async () => {
    assert.ok(health.headers.has("referrer-policy"));
  });

  await test("API rate limit headers present", async () => {
    assert.ok(health.headers.has("ratelimit"));
  });

  console.log("\n=== CORS AND ORIGIN PROTECTION ===");

  const credentials = {
    email: "security-test@example.com",
    password: "Demo1234",
  };

  await test("Approved frontend origin allowed", async () => {
    const result = await request("/health", {
      headers: { Origin: CLIENT_URL },
    });

    assert.equal(result.status, 200);
    assert.equal(result.headers.get("access-control-allow-origin"), CLIENT_URL);
    assert.equal(
      result.headers.get("access-control-allow-credentials"),
      "true",
    );
  });

  await test("Unapproved origin rejected", async () => {
    const result = await request("/auth/login", {
      method: "POST",
      headers: {
        Origin: "https://unapproved.example",
      },
      body: JSON.stringify(credentials),
    });

    assert.equal(result.status, 403);
  });

  await test("Cross-site modification rejected", async () => {
    const result = await request("/auth/login", {
      method: "POST",
      headers: {
        "Sec-Fetch-Site": "cross-site",
      },
      body: JSON.stringify(credentials),
    });

    assert.equal(result.status, 403);
  });

  await test("Null origin rejected", async () => {
    const result = await request("/auth/login", {
      method: "POST",
      headers: { Origin: "null" },
      body: JSON.stringify(credentials),
    });

    assert.equal(result.status, 403);
  });

  console.log("\n=== SAFE ERROR HANDLING ===");

  await test("Unknown API endpoint returns safe 404", async () => {
    const result = await request("/nonexistent");

    assert.equal(result.status, 404);
    assert.equal(result.data.message, "API endpoint not found.");
  });

  await test("Malformed JSON returns safe 400", async () => {
    const result = await request("/auth/login", {
      method: "POST",
      body: '{"email":',
    });

    assert.equal(result.status, 400);
    assert.equal(result.data.message, "Invalid JSON request body.");
  });

  await test("Oversized request returns safe 413", async () => {
    const result = await request("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        fullName: "A".repeat(20000),
      }),
    });

    assert.equal(result.status, 413);
    assert.equal(result.data.message, "Request body is too large.");
  });

  console.log("\n=== AUTHENTICATION RATE LIMITING ===");

  await test("Login rate limiter blocks excessive attempts", async () => {
    const statuses = [];

    for (let i = 0; i < 11; i++) {
      const result = await request("/auth/login", {
        method: "POST",
        body: JSON.stringify(credentials),
      });

      statuses.push(result.status);
    }

    console.log("Login statuses:", statuses.join(", "));

    assert.equal(statuses.filter((status) => status === 401).length, 10);

    assert.equal(statuses[10], 429);
  });

  console.log("\n=== REGISTRATION RATE LIMITING ===");

  await test("Registration rate limiter blocks excessive attempts", async () => {
    const statuses = [];

    for (let i = 0; i < 11; i++) {
      const result = await request("/auth/register", {
        method: "POST",
        body: JSON.stringify({}),
      });

      statuses.push(result.status);
    }

    console.log("Registration statuses:", statuses.join(", "));

    assert.equal(statuses.filter((status) => status === 400).length, 10);

    assert.equal(statuses[10], 429);
  });

  console.log("\n=== GENERAL API RATE LIMITING ===");

  await test("General API rate limiter blocks excessive requests", async () => {
    let blocked = false;

    for (let i = 0; i < 301; i++) {
      const result = await request("/health");

      if (result.status === 429) {
        blocked = true;

        assert.equal(
          result.data.message,
          "Too many requests. Please try again later.",
        );

        console.log("General API limit reached.");
        break;
      }

      assert.equal(result.status, 200);
    }

    assert.equal(blocked, true);
  });

  console.log("\n==============================");
  console.log("FINAL SECURITY TEST RESULTS");
  console.log("Passed:", passed);
  console.log("Failed:", failed);
  console.log("Total:", passed + failed);
  console.log("==============================");

  if (failed > 0) {
    process.exitCode = 1;
  }
};

run().catch((error) => {
  console.error("Testing stopped:", error.message);
  process.exitCode = 1;
});
