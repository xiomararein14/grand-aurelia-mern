import { useState } from "react";
import { Routes, Route } from "react-router-dom";

import Layout from "./components/layout/Layout.jsx";
import ProtectedRoute from "./components/routing/ProtectedRoute.jsx";
import ScrollToTop from "./components/routing/ScrollToTop.jsx";

import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Reservation from "./pages/Reservation.jsx";
import Confirmation from "./pages/Confirmation.jsx";
import MyReservations from "./pages/MyReservations.jsx";
import MyProfile from "./pages/MyProfile.jsx";

import { sampleReservations } from "./data/sampleReservations.js";
import { sampleProfile } from "./data/sampleProfile.js";
import { rooms } from "./data/rooms.js";

function App() {
  /* SHARED RESERVATION STATE */

  const [reservations, setReservations] = useState(() =>
    sampleReservations.map((reservation) => ({
      ...reservation,
      roomImage: rooms.find((room) => room.id === reservation.roomId)?.image,
    })),
  );

  /* SHARED PROFILE STATE */

  const [profile, setProfile] = useState(sampleProfile);

  /* TEMPORARY DEMO AUTHENTICATION */

  const [isLoggedIn, setIsLoggedIn] = useState(false);

  function handleLogin() {
    setIsLoggedIn(true);
  }

  function handleLogout() {
    setIsLoggedIn(false);
  }

  /* UPDATE EXISTING RESERVATION */

  function handleUpdateReservation(updatedReservation) {
    setReservations((prev) =>
      prev.map((reservation) =>
        reservation.id === updatedReservation.id &&
        reservation.status === "upcoming"
          ? {
              ...reservation,
              ...updatedReservation,
              status: reservation.status,
              bookingReference: reservation.bookingReference,
              isSample: reservation.isSample,
              roomImage: rooms.find(
                (room) => room.id === updatedReservation.roomId,
              )?.image,
            }
          : reservation,
      ),
    );
  }

  return (
    <>
      <ScrollToTop />

      <Routes>
        {/* MAIN WEBSITE PAGES */}

        <Route
          element={
            <Layout
              isLoggedIn={isLoggedIn}
              profile={profile}
              onLogout={handleLogout}
            />
          }
        >
          <Route index element={<Home />} />

          <Route path="/reservation" element={<Reservation />} />

          <Route
            path="/confirmation"
            element={
              <Confirmation
                isLoggedIn={isLoggedIn}
                onUpdateReservation={handleUpdateReservation}
              />
            }
          />

          {/* PROTECTED ACCOUNT PAGES */}

          <Route
            path="/my-reservations"
            element={
              <ProtectedRoute isLoggedIn={isLoggedIn}>
                <MyReservations
                  reservations={reservations}
                  setReservations={setReservations}
                />
              </ProtectedRoute>
            }
          />

          <Route
            path="/my-profile"
            element={
              <ProtectedRoute isLoggedIn={isLoggedIn}>
                <MyProfile
                  profile={profile}
                  setProfile={setProfile}
                  onLogout={handleLogout}
                />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* AUTHENTICATION PAGES */}

        <Route path="/login" element={<Login onLogin={handleLogin} />} />

        <Route path="/signup" element={<Signup />} />
      </Routes>
    </>
  );
}

export default App;
