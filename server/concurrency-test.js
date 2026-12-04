const assert = require("node:assert/strict");

const BASE_URL = "http://localhost:5000/api";

let passed = 0;
let failed = 0;

const request = async (endpoint, method = "GET", body, cookie) => {
  const headers = {
    "Content-Type": "application/json",
  };

  if (cookie) {
    headers.Cookie = cookie;
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method,
    headers,
    ...(body !== undefined && {
      body: JSON.stringify(body),
    }),
  });

  return {
    status: response.status,
    data: await response.json(),
    cookie: response.headers.get("set-cookie")?.split(";")[0],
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
  const uniqueId = Date.now();

  const account = {
    fullName: "Concurrency Test",
    email: `concurrency-${uniqueId}@example.com`,
    password: "Demo1234",
    confirmPassword: "Demo1234",
    termsAccepted: true,
  };

  console.log("\n=== CONCURRENT REGISTRATION ===");

  await test("Prevent simultaneous duplicate accounts", async () => {
    const results = await Promise.all(
      Array.from({ length: 5 }, () =>
        request("/auth/register", "POST", account),
      ),
    );

    const created = results.filter((r) => r.status === 201);
    const rejected = results.filter((r) => r.status === 409);

    console.log("Created:", created.length);
    console.log("Rejected:", rejected.length);

    assert.equal(created.length, 1);
    assert.equal(rejected.length, 4);
  });

  const login = await request("/auth/login", "POST", {
    email: account.email,
    password: account.password,
  });

  assert.equal(login.status, 200);
  assert.ok(login.cookie);

  const cookie = login.cookie;

  console.log("\n=== CONCURRENT PROFILE UPDATES ===");

  const secondAccount = {
    ...account,
    email: `second-${uniqueId}@example.com`,
  };

  const secondRegistration = await request(
    "/auth/register",
    "POST",
    secondAccount,
  );

  assert.equal(secondRegistration.status, 201);

  const secondLogin = await request("/auth/login", "POST", {
    email: secondAccount.email,
    password: secondAccount.password,
  });

  assert.equal(secondLogin.status, 200);
  assert.ok(secondLogin.cookie);

  const sharedEmail = `shared-${uniqueId}@example.com`;

  await test("Prevent conflicting profile email updates", async () => {
    const profile = {
      fullName: "Concurrency Test",
      email: sharedEmail,
      phone: "09171234567",
    };

    const results = await Promise.all([
      request("/profile", "PUT", profile, cookie),
      request("/profile", "PUT", profile, secondLogin.cookie),
    ]);

    assert.equal(results.filter((r) => r.status === 200).length, 1);

    assert.equal(results.filter((r) => r.status === 409).length, 1);
  });

  console.log("\n=== CONCURRENT RESERVATIONS ===");

  const futureDate = (days) => {
    const date = new Date(Date.now() + days * 86400000);

    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Manila",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
  };

  const reservation = {
    roomId: "deluxe",
    checkIn: futureDate(20),
    checkOut: futureDate(23),
    guests: 2,
    fullName: "Concurrency Test",
    email: account.email,
    phone: "09171234567",
    specialRequests: "",
    termsAccepted: true,
  };

  let bookingResults = [];

  await test("Prevent overbooking of 10 available rooms", async () => {
    bookingResults = await Promise.all(
      Array.from({ length: 12 }, (_, index) =>
        request(
          "/reservations",
          "POST",
          reservation,
          index % 2 === 0 ? cookie : secondLogin.cookie,
        ),
      ),
    );

    const created = bookingResults.filter((r) => r.status === 201);
    const rejected = bookingResults.filter((r) => r.status === 409);

    console.log("Successful reservations:", created.length);
    console.log("Rejected reservations:", rejected.length);

    assert.equal(created.length, 10);
    assert.equal(rejected.length, 2);
  });

  await test("Verify room availability after concurrent bookings", async () => {
    const result = await request("/rooms/availability", "POST", {
      roomId: reservation.roomId,
      checkIn: reservation.checkIn,
      checkOut: reservation.checkOut,
      guests: reservation.guests,
    });

    assert.equal(result.status, 200);
    assert.equal(result.data.availableRooms, 0);
    assert.equal(result.data.isAvailable, false);
  });

  await test("Verify unique booking references", async () => {
    const references = bookingResults
      .filter((r) => r.status === 201)
      .map((r) => r.data.reservation.bookingReference);

    assert.equal(references.length, 10);
    assert.ok(references.every(Boolean));
    assert.equal(new Set(references).size, 10);
  });

  await test("Prevent simultaneous duplicate cancellations", async () => {
    const index = bookingResults.findIndex((r) => r.status === 201);

    assert.ok(index >= 0);

    const id = bookingResults[index].data.reservation.id;
    const ownerCookie = index % 2 === 0 ? cookie : secondLogin.cookie;

    const results = await Promise.all([
      request(`/reservations/${id}/cancel`, "PATCH", undefined, ownerCookie),
      request(`/reservations/${id}/cancel`, "PATCH", undefined, ownerCookie),
    ]);

    assert.equal(results.filter((r) => r.status === 200).length, 1);

    assert.equal(results.filter((r) => r.status === 400).length, 1);
  });

  await test("Verify availability restored after cancellation", async () => {
    const result = await request("/rooms/availability", "POST", {
      roomId: reservation.roomId,
      checkIn: reservation.checkIn,
      checkOut: reservation.checkOut,
      guests: reservation.guests,
    });

    assert.equal(result.status, 200);
    assert.equal(result.data.availableRooms, 1);
    assert.equal(result.data.isAvailable, true);
  });

  console.log("\n=== CONCURRENT PASSWORD CHANGES ===");

  await test("Prevent conflicting password changes", async () => {
    const passwords = ["NewDemo1234A", "NewDemo1234B"];

    const results = await Promise.all(
      passwords.map((password) =>
        request(
          "/profile/password",
          "PUT",
          {
            currentPassword: "Demo1234",
            newPassword: password,
            confirmPassword: password,
          },
          cookie,
        ),
      ),
    );

    const winner = results.findIndex((r) => r.status === 200);

    assert.equal(results.filter((r) => r.status === 200).length, 1);

    assert.equal(
      results.filter((r) => [400, 401, 409].includes(r.status)).length,
      1,
    );

    const profile = await request("/auth/me", "GET", undefined, cookie);

    assert.equal(profile.status, 401);

    const emails = [account.email, sharedEmail];

    const successfulLogins = [];

    for (const email of emails) {
      for (const password of passwords) {
        const result = await request("/auth/login", "POST", {
          email,
          password,
        });

        if (result.status === 200) {
          successfulLogins.push(password);
        }
      }
    }

    assert.equal(successfulLogins.length, 1);
    assert.equal(successfulLogins[0], passwords[winner]);
  });

  console.log("\n==============================");
  console.log("FINAL CONCURRENCY TEST RESULTS");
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
