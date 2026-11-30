import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  CalendarDays,
  Users,
  User,
  Mail,
  Phone,
  MessageSquareText,
  PencilLine,
  Info,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";

import BookingSummary from "../components/rooms/BookingSummary.jsx";
import { rooms } from "../data/rooms.js";

function formatDate(date) {
  if (!date) return "Not selected";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not selected";
  }

  return new Intl.DateTimeFormat("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsedDate);
}

function Confirmation({ isLoggedIn, onUpdateReservation }) {
  const location = useLocation();
  const navigate = useNavigate();

  const reservation = location.state?.reservation || null;
  const [notice, setNotice] = useState("");

  const room = rooms.find((r) => r.id === reservation?.roomId);

  // Handle missing reservation details
  if (!reservation || !room || !reservation.guestInfo) {
    return (
      <div className="confirmation-page">
        <section className="page-banner">
          <div className="container page-banner__inner">
            <p className="eyebrow">Your Aurelia Experience</p>
            <h1>Review Your Reservation</h1>
            <p>Let us help you plan your exceptional stay.</p>
          </div>
        </section>

        <section className="confirmation">
          <div className="container confirmation-empty">
            <CalendarDays size={42} strokeWidth={1.2} />

            <h2>No Reservation to Review</h2>

            <p>
              Your reservation details are currently unavailable. Please start a
              reservation to continue.
            </p>

            <Link to="/reservation" className="btn btn-primary">
              <ArrowLeft size={16} />
              Start a Reservation
            </Link>
          </div>
        </section>
      </div>
    );
  }

  function handleEdit() {
    navigate("/reservation", {
      state: { reservation },
    });
  }

  function handleConfirm() {
    // Require demo login before confirming or updating a reservation.

    if (!isLoggedIn) {
      navigate("/login", {
        state: {
          from: {
            pathname: "/confirmation",
            state: { reservation },
          },
        },
      });

      return;
    }

    // Update an existing sample reservation.

    if (reservation.isSample && reservation.id) {
      onUpdateReservation(reservation);

      navigate("/my-reservations", {
        replace: true,
      });

      return;
    }

    // New reservation preview.

    setNotice(
      "Your reservation details have been reviewed successfully. Final booking confirmation will be available once the booking service is connected. No reservation has been saved yet.",
    );
  }

  return (
    <div className="confirmation-page">
      {/* PAGE BANNER */}
      <section className="page-banner">
        <div className="container page-banner__inner">
          <p className="eyebrow">Your Aurelia Experience</p>

          <h1>Review Your Reservation</h1>

          <p>Take a moment to review the details of your upcoming stay.</p>
        </div>
      </section>

      <section className="confirmation">
        <div className="container confirmation__grid">
          {/* LEFT: RESERVATION DETAILS */}
          <div className="confirmation__details-col">
            {/* STAY DETAILS */}
            <div className="details-card">
              <h2 className="form-section-heading form-section-heading--icon">
                <CalendarDays size={20} strokeWidth={1.5} />
                Your Stay
              </h2>

              <dl className="details-list">
                <div className="details-list__row">
                  <dt>Room Type</dt>
                  <dd>{room.name}</dd>
                </div>

                <div className="details-list__row">
                  <dt>Check-in</dt>
                  <dd>{formatDate(reservation.checkIn)}</dd>
                </div>

                <div className="details-list__row">
                  <dt>Check-out</dt>
                  <dd>{formatDate(reservation.checkOut)}</dd>
                </div>

                <div className="details-list__row">
                  <dt>Duration</dt>
                  <dd>
                    {reservation.nights}{" "}
                    {reservation.nights === 1 ? "Night" : "Nights"}
                  </dd>
                </div>

                <div className="details-list__row">
                  <dt>
                    <Users size={15} strokeWidth={1.5} />
                    Guests
                  </dt>

                  <dd>
                    {reservation.guests}{" "}
                    {reservation.guests === 1 ? "Guest" : "Guests"}
                  </dd>
                </div>
              </dl>
            </div>

            {/* GUEST INFORMATION */}
            <div className="details-card">
              <h2 className="form-section-heading form-section-heading--icon">
                <User size={20} strokeWidth={1.5} />
                Guest Information
              </h2>

              <dl className="details-list">
                <div className="details-list__row">
                  <dt>Full Name</dt>
                  <dd>{reservation.guestInfo.fullName}</dd>
                </div>

                <div className="details-list__row">
                  <dt>
                    <Mail size={15} strokeWidth={1.5} />
                    Email Address
                  </dt>
                  <dd>{reservation.guestInfo.email}</dd>
                </div>

                <div className="details-list__row">
                  <dt>
                    <Phone size={15} strokeWidth={1.5} />
                    Contact Number
                  </dt>
                  <dd>{reservation.guestInfo.phone}</dd>
                </div>

                <div className="details-list__row details-list__row--block">
                  <dt>
                    <MessageSquareText size={15} strokeWidth={1.5} />
                    Special Requests
                  </dt>

                  <dd>
                    {reservation.guestInfo.specialRequests || "None specified"}
                  </dd>
                </div>
              </dl>
            </div>

            {/* RESERVATION ACTIONS */}
            <div className="details-card confirmation-final">
              <div className="confirmation-final__heading">
                <ShieldCheck size={23} strokeWidth={1.5} />

                <div>
                  <h3>Ready for Your Stay?</h3>
                  <p>
                    Please ensure that all reservation details are correct
                    before proceeding.
                  </p>
                </div>
              </div>

              {notice && (
                <div className="form-notice confirmation__notice" role="status">
                  <Info size={18} aria-hidden="true" />
                  <span>{notice}</span>
                </div>
              )}

              <div className="confirmation__actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={handleEdit}
                >
                  <PencilLine size={16} strokeWidth={1.5} />
                  Edit Reservation
                </button>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleConfirm}
                >
                  {reservation.isSample && reservation.id
                    ? "Save Changes"
                    : "Confirm Reservation"}
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: BOOKING SUMMARY */}
          <div className="confirmation__summary-col">
            <BookingSummary
              room={room}
              checkIn={reservation.checkIn}
              checkOut={reservation.checkOut}
              nights={reservation.nights}
              guests={reservation.guests}
              total={reservation.totalAmount}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

export default Confirmation;
