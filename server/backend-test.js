const assert = require("node:assert/strict");

const BASE_URL = "http://localhost:5000/api";
const CLIENT_URL = "http://localhost:5173";

let passed = 0;
let failed = 0;

const request = async (endpoint, method = "GET", body, cookie) => {
  const headers = {
    "Content-Type": "application/json",
    Origin: CLIENT_URL,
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

const futureDate = (days) => {
  const date = new Date(Date.now() + days * 86400000);

  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
};

const run = async () => {
  const uniqueId = Date.now();

  const account = {
    fullName: "Final Backend Test",
    email: `final-${uniqueId}@example.com`,
    password: "Demo1234",
    confirmPassword: "Demo1234",
    termsAccepted: true,
  };

  let cookie;
  let secondCookie;
  let userId;
  let reservationId;
  let bookingReference;

  console.log("\n=== SERVER AND AUTHENTICATION ===");

  await test("API health check", async () => {
    const result = await request("/health");

    assert.equal(result.status, 200);
    assert.equal(result.data.success, true);
  });

  await test("Unauthorized profile access rejected", async () => {
    const result = await request("/profile");
    assert.equal(result.status, 401);
  });

  await test("Unauthorized reservation access rejected", async () => {
    const result = await request("/reservations");
    assert.equal(result.status, 401);
  });

  await test("Account registration", async () => {
    const result = await request("/auth/register", "POST", account);

    assert.equal(result.status, 201);
    assert.equal(result.data.success, true);
  });

  await test("Duplicate registration rejected", async () => {
    const result = await request("/auth/register", "POST", account);

    assert.equal(result.status, 409);
  });

  await test("Incorrect password rejected", async () => {
    const result = await request("/auth/login", "POST", {
      email: account.email,
      password: "WrongPassword123",
    });

    assert.equal(result.status, 401);
  });

  await test("Successful login and session creation", async () => {
    const result = await request("/auth/login", "POST", {
      email: account.email,
      password: account.password,
      rememberMe: true,
    });

    assert.equal(result.status, 200);
    assert.ok(result.cookie);

    cookie = result.cookie;
  });

  await test("Retrieve authenticated user", async () => {
    const result = await request("/auth/me", "GET", undefined, cookie);

    assert.equal(result.status, 200);
    assert.equal(result.data.user.email, account.email);
    assert.equal(result.data.user.role, "user");
    assert.equal("passwordHash" in result.data.user, false);

    userId = result.data.user.id;
    assert.ok(userId);
  });

  console.log("\n=== ROOM MANAGEMENT ===");

  await test("Retrieve all room types", async () => {
    const result = await request("/rooms");

    assert.equal(result.status, 200);
    assert.equal(result.data.rooms.length, 3);

    const totalRooms = result.data.rooms.reduce(
      (sum, room) => sum + room.totalRooms,
      0,
    );

    assert.equal(totalRooms, 30);
  });

  await test("Retrieve Deluxe Room details", async () => {
    const result = await request("/rooms/deluxe");

    assert.equal(result.status, 200);
    assert.equal(result.data.room.pricePerNight, 5500);
    assert.equal(result.data.room.maxGuests, 2);
  });

  await test("Invalid room rejected", async () => {
    const result = await request("/rooms/nonexistent");
    assert.equal(result.status, 404);
  });

  const booking = {
    roomId: "deluxe",
    checkIn: futureDate(14),
    checkOut: futureDate(17),
    guests: 2,
    fullName: account.fullName,
    email: account.email,
    phone: "09171234567",
    specialRequests: "Extra pillows",
    termsAccepted: true,
  };

  const availabilityBody = {
    roomId: booking.roomId,
    checkIn: booking.checkIn,
    checkOut: booking.checkOut,
    guests: booking.guests,
  };

  await test("Room availability and price calculation", async () => {
    const result = await request(
      "/rooms/availability",
      "POST",
      availabilityBody,
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.availableRooms, 10);
    assert.equal(result.data.isAvailable, true);
    assert.equal(result.data.nights, 3);
    assert.equal(result.data.estimatedTotal, 16500);
  });

  await test("Guest capacity validation", async () => {
    const result = await request("/rooms/availability", "POST", {
      ...availabilityBody,
      guests: 3,
    });

    assert.equal(result.status, 400);
  });

  await test("Invalid reservation dates rejected", async () => {
    const result = await request("/rooms/availability", "POST", {
      ...availabilityBody,
      checkOut: booking.checkIn,
    });

    assert.equal(result.status, 400);
  });

  console.log("\n=== RESERVATION CRUD ===");

  await test("Create reservation with server-side pricing", async () => {
    const result = await request(
      "/reservations",
      "POST",
      {
        ...booking,
        pricePerNight: 1,
        totalAmount: 1,
        nights: 1,
        userId: "manipulated-user",
        status: "completed",
      },
      cookie,
    );

    assert.equal(result.status, 201);

    const reservation = result.data.reservation;

    assert.equal(reservation.userId, userId);
    assert.equal(reservation.status, "upcoming");
    assert.equal(reservation.pricePerNight, 5500);
    assert.equal(reservation.nights, 3);
    assert.equal(reservation.totalAmount, 16500);

    reservationId = reservation.id;
    bookingReference = reservation.bookingReference;

    assert.ok(reservationId);
    assert.ok(bookingReference);
  });

  await test("Retrieve personal reservations", async () => {
    const result = await request("/reservations", "GET", undefined, cookie);

    assert.equal(result.status, 200);
    assert.equal(result.data.count, 1);
    assert.equal(result.data.reservations[0].id, reservationId);
  });

  await test("Retrieve specific reservation", async () => {
    const result = await request(
      `/reservations/${reservationId}`,
      "GET",
      undefined,
      cookie,
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.reservation.bookingReference, bookingReference);
  });

  await test("Availability reduced after booking", async () => {
    const result = await request(
      "/rooms/availability",
      "POST",
      availabilityBody,
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.availableRooms, 9);
  });

  await test("Update reservation", async () => {
    const result = await request(
      `/reservations/${reservationId}`,
      "PUT",
      {
        ...booking,
        roomId: "premier",
        guests: 3,
        checkOut: futureDate(18),
        specialRequests: "Extra towels",
      },
      cookie,
    );

    assert.equal(result.status, 200);

    const reservation = result.data.reservation;

    assert.equal(reservation.id, reservationId);
    assert.equal(reservation.bookingReference, bookingReference);
    assert.equal(reservation.roomId, "premier");
    assert.equal(reservation.nights, 4);
    assert.equal(reservation.totalAmount, 34000);
    assert.equal(reservation.guestInfo.specialRequests, "Extra towels");
  });

  await test("Delete upcoming reservation rejected", async () => {
    const result = await request(
      `/reservations/${reservationId}`,
      "DELETE",
      undefined,
      cookie,
    );

    assert.equal(result.status, 400);
  });

  console.log("\n=== RESERVATION OWNERSHIP ===");

  const secondAccount = {
    ...account,
    fullName: "Second Test User",
    email: `second-final-${uniqueId}@example.com`,
  };

  await test("Create second independent user session", async () => {
    const registration = await request("/auth/register", "POST", secondAccount);

    assert.equal(registration.status, 201);

    const login = await request("/auth/login", "POST", {
      email: secondAccount.email,
      password: secondAccount.password,
    });

    assert.equal(login.status, 200);
    assert.ok(login.cookie);

    secondCookie = login.cookie;
  });

  await test("Other user's reservation list remains empty", async () => {
    const result = await request(
      "/reservations",
      "GET",
      undefined,
      secondCookie,
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.count, 0);
  });

  await test("Unauthorized reservation retrieval rejected", async () => {
    const result = await request(
      `/reservations/${reservationId}`,
      "GET",
      undefined,
      secondCookie,
    );

    assert.equal(result.status, 404);
  });

  await test("Unauthorized reservation update rejected", async () => {
    const result = await request(
      `/reservations/${reservationId}`,
      "PUT",
      booking,
      secondCookie,
    );

    assert.equal(result.status, 404);
  });

  await test("Unauthorized cancellation rejected", async () => {
    const result = await request(
      `/reservations/${reservationId}/cancel`,
      "PATCH",
      undefined,
      secondCookie,
    );

    assert.equal(result.status, 404);
  });

  await test("Unauthorized deletion rejected", async () => {
    const result = await request(
      `/reservations/${reservationId}`,
      "DELETE",
      undefined,
      secondCookie,
    );

    assert.equal(result.status, 404);
  });

  console.log("\n=== CANCELLATION AND DELETION ===");

  await test("Cancel personal reservation", async () => {
    const result = await request(
      `/reservations/${reservationId}/cancel`,
      "PATCH",
      undefined,
      cookie,
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.reservation.status, "cancelled");
  });

  await test("Repeated cancellation rejected", async () => {
    const result = await request(
      `/reservations/${reservationId}/cancel`,
      "PATCH",
      undefined,
      cookie,
    );

    assert.equal(result.status, 400);
  });

  await test("Availability restored after cancellation", async () => {
    const result = await request("/rooms/availability", "POST", {
      roomId: "premier",
      checkIn: booking.checkIn,
      checkOut: futureDate(18),
      guests: 3,
    });

    assert.equal(result.status, 200);
    assert.equal(result.data.availableRooms, 10);
  });

  await test("Delete cancelled reservation", async () => {
    const result = await request(
      `/reservations/${reservationId}`,
      "DELETE",
      undefined,
      cookie,
    );

    assert.equal(result.status, 200);
  });

  await test("Verify reservation permanently removed", async () => {
    const result = await request("/reservations", "GET", undefined, cookie);

    assert.equal(result.status, 200);
    assert.equal(result.data.count, 0);
  });

  console.log("\n=== PROFILE MANAGEMENT ===");

  await test("Retrieve personal profile", async () => {
    const result = await request("/profile", "GET", undefined, cookie);

    assert.equal(result.status, 200);
    assert.equal(result.data.profile.id, userId);
    assert.equal(result.data.profile.email, account.email);
    assert.equal("passwordHash" in result.data.profile, false);
  });

  const updatedEmail = `updated-final-${uniqueId}@example.com`;

  await test("Update profile and protect restricted fields", async () => {
    const result = await request(
      "/profile",
      "PUT",
      {
        fullName: "Updated Test User",
        email: updatedEmail,
        phone: "09171234567",
        role: "admin",
        passwordHash: "manipulated-password",
      },
      cookie,
    );

    assert.equal(result.status, 200);
    assert.equal(result.data.profile.id, userId);
    assert.equal(result.data.profile.fullName, "Updated Test User");
    assert.equal(result.data.profile.email, updatedEmail);
    assert.equal(result.data.profile.role, "user");
  });

  await test("Updated profile reflected in current session", async () => {
    const result = await request("/auth/me", "GET", undefined, cookie);

    assert.equal(result.status, 200);
    assert.equal(result.data.user.email, updatedEmail);
    assert.equal(result.data.user.fullName, "Updated Test User");
  });

  await test("Duplicate profile email rejected", async () => {
    const result = await request(
      "/profile",
      "PUT",
      {
        fullName: "Updated Test User",
        email: secondAccount.email,
        phone: "09171234567",
      },
      cookie,
    );

    assert.equal(result.status, 409);
  });

  console.log("\n=== PASSWORD AND SESSION SECURITY ===");

  await test("Incorrect current password rejected", async () => {
    const result = await request(
      "/profile/password",
      "PUT",
      {
        currentPassword: "Incorrect123",
        newPassword: "NewDemo1234",
        confirmPassword: "NewDemo1234",
      },
      cookie,
    );

    assert.equal(result.status, 400);
  });

  await test("Successful password change", async () => {
    const result = await request(
      "/profile/password",
      "PUT",
      {
        currentPassword: account.password,
        newPassword: "NewDemo1234",
        confirmPassword: "NewDemo1234",
      },
      cookie,
    );

    assert.equal(result.status, 200);
  });

  await test("Old session invalidated after password change", async () => {
    const result = await request("/auth/me", "GET", undefined, cookie);

    assert.equal(result.status, 401);
  });

  await test("Old password rejected", async () => {
    const result = await request("/auth/login", "POST", {
      email: updatedEmail,
      password: account.password,
    });

    assert.equal(result.status, 401);
  });

  await test("Login using updated credentials", async () => {
    const result = await request("/auth/login", "POST", {
      email: updatedEmail,
      password: "NewDemo1234",
    });

    assert.equal(result.status, 200);
    assert.ok(result.cookie);

    cookie = result.cookie;
  });

  await test("Successful logout", async () => {
    const result = await request("/auth/logout", "POST", undefined, cookie);

    assert.equal(result.status, 200);
  });

  await test("Logged-out session cannot access profile", async () => {
    const result = await request("/profile", "GET", undefined, cookie);

    assert.equal(result.status, 401);
  });

  await test("Independent user session remains valid", async () => {
    const result = await request("/auth/me", "GET", undefined, secondCookie);

    assert.equal(result.status, 200);
    assert.equal(result.data.user.email, secondAccount.email);
  });

  console.log("\n================================");
  console.log("FINAL BACKEND TEST RESULTS");
  console.log("Passed:", passed);
  console.log("Failed:", failed);
  console.log("Total:", passed + failed);
  console.log("================================");

  if (failed > 0) {
    process.exitCode = 1;
  }
};

run().catch((error) => {
  console.error("Testing stopped:", error.message);
  process.exitCode = 1;
});
