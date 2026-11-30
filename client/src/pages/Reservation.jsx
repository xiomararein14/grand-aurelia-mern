import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Info } from "lucide-react";

import CustomDatePicker from "../components/ui/CustomDatePicker.jsx";
import GuestSelector from "../components/ui/GuestSelector.jsx";
import RoomSelect from "../components/rooms/RoomSelect.jsx";
import BookingSummary from "../components/rooms/BookingSummary.jsx";

import { rooms } from "../data/rooms.js";

/* =============================================================
   DATE UTILITIES
   ============================================================= */

function normalizeDate(value) {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  date.setHours(0, 0, 0, 0);

  return date;
}

function getToday() {
  return normalizeDate(new Date());
}

function nightsBetween(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0;

  const start = Date.UTC(
    checkIn.getFullYear(),
    checkIn.getMonth(),
    checkIn.getDate(),
  );

  const end = Date.UTC(
    checkOut.getFullYear(),
    checkOut.getMonth(),
    checkOut.getDate(),
  );

  return Math.max(0, (end - start) / 86400000);
}

/* =============================================================
   FORM VALIDATION
   ============================================================= */

function validate(data, room) {
  const errors = {};

  if (!data.roomId) {
    errors.roomId = "Please select a room.";
  }

  if (!data.checkIn) {
    errors.checkIn = "Check-in date is required.";
  } else if (data.checkIn < getToday()) {
    errors.checkIn = "Check-in cannot be in the past.";
  }

  if (!data.checkOut) {
    errors.checkOut = "Check-out date is required.";
  } else if (data.checkIn && data.checkOut <= data.checkIn) {
    errors.checkOut = "Check-out must be after check-in.";
  }

  if (!Number.isInteger(data.guests) || data.guests < 1) {
    errors.guests = "Please select a valid number of guests.";
  } else if (data.guests > room.capacity) {
    errors.guests = `${room.name} accommodates up to ${room.capacity} guests.`;
  }

  if (!data.fullname.trim()) {
    errors.fullname = "Full name is required.";
  }

  if (!data.email.trim()) {
    errors.email = "Email address is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  const phone = data.phone.trim();
  const phoneDigits = phone.replace(/\D/g, "");

  if (!phone) {
    errors.phone = "Contact number is required.";
  } else if (
    !/^\+?[\d\s()-]+$/.test(phone) ||
    phoneDigits.length < 7 ||
    phoneDigits.length > 15
  ) {
    errors.phone = "Enter a valid contact number.";
  }

  if (!data.terms) {
    errors.terms =
      "You must agree to the Terms and Conditions and Cancellation Policy.";
  }

  return errors;
}

/* =============================================================
   RESERVATION PAGE
   ============================================================= */

function Reservation() {
  const location = useLocation();
  const navigate = useNavigate();

  const editingReservation = location.state?.reservation || null;

  const incoming = editingReservation
    ? {
        roomId: editingReservation.roomId,
        checkIn: editingReservation.checkIn,
        checkOut: editingReservation.checkOut,
        guests: editingReservation.guests,
        fullname: editingReservation.guestInfo?.fullName,
        email: editingReservation.guestInfo?.email,
        phone: editingReservation.guestInfo?.phone,
        specialRequests: editingReservation.guestInfo?.specialRequests,
        terms: editingReservation.termsAccepted,
      }
    : location.state || {};

  const initialGuests =
    Number.isInteger(Number(incoming.guests)) && Number(incoming.guests) > 0
      ? Number(incoming.guests)
      : 2;

  const initialRoom =
    rooms.find(
      (room) => room.id === incoming.roomId && room.capacity >= initialGuests,
    ) ||
    rooms.find((room) => room.capacity >= initialGuests) ||
    rooms[0];

  const [formData, setFormData] = useState({
    roomId: initialRoom.id,
    checkIn: normalizeDate(incoming.checkIn),
    checkOut: normalizeDate(incoming.checkOut),
    guests: initialGuests,
    fullname: incoming.fullname || "",
    email: incoming.email || "",
    phone: incoming.phone || "",
    specialRequests: incoming.specialRequests || "",
    terms: Boolean(incoming.terms),
  });

  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");

  /* SELECTED ROOM AND BOOKING CALCULATIONS */

  const selectedRoom =
    rooms.find((room) => room.id === formData.roomId) || rooms[0];

  const nights = nightsBetween(formData.checkIn, formData.checkOut);

  const total = nights * selectedRoom.price;

  const minCheckOut = new Date(
    formData.checkIn && formData.checkIn >= getToday()
      ? formData.checkIn
      : getToday(),
  );

  minCheckOut.setDate(minCheckOut.getDate() + 1);

  const maxGuests = Math.max(...rooms.map((room) => room.capacity));

  /* =============================================================
     INPUT HANDLERS
     ============================================================= */

  function updateField(name, value) {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: undefined,
    }));

    setNotice("");
  }

  function handleRoomSelect(roomId) {
    const room = rooms.find((item) => item.id === roomId);

    if (!room) return;

    updateField("roomId", roomId);

    setErrors((prev) => ({
      ...prev,
      guests:
        formData.guests > room.capacity
          ? `${room.name} accommodates up to ${room.capacity} guests.`
          : undefined,
    }));
  }

  function handleGuestChange(value) {
    const guests = Number(value);

    updateField("guests", guests);

    setErrors((prev) => ({
      ...prev,
      guests:
        guests > selectedRoom.capacity
          ? `${selectedRoom.name} accommodates up to ${selectedRoom.capacity} guests.`
          : undefined,
    }));
  }

  function handleCheckInChange(value) {
    const date = normalizeDate(value);

    updateField("checkIn", date);

    if (formData.checkOut && (!date || formData.checkOut <= date)) {
      updateField("checkOut", null);
    }
  }

  function handleInputChange(e) {
    const { name, value, type, checked } = e.target;

    updateField(name, type === "checkbox" ? checked : value);
  }

  function handlePolicyClick(e) {
    e.preventDefault();

    setNotice(
      "Our Terms and Conditions and Cancellation Policy will be available soon.",
    );
  }

  /* =============================================================
     FORM SUBMISSION
     ============================================================= */

  function handleSubmit(e) {
    e.preventDefault();

    const validationErrors = validate(formData, selectedRoom);

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setNotice("Please review the highlighted fields before continuing.");

      return;
    }

    const reservationDraft = {
      id: editingReservation?.id || null,
      isSample: editingReservation?.isSample || false,
      roomId: selectedRoom.id,
      roomName: selectedRoom.name,
      pricePerNight: selectedRoom.price,
      checkIn: formData.checkIn,
      checkOut: formData.checkOut,
      nights,
      guests: formData.guests,
      totalAmount: total,

      guestInfo: {
        fullName: formData.fullname.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        specialRequests: formData.specialRequests.trim(),
      },

      termsAccepted: formData.terms,
      status: editingReservation?.status || "draft",
      bookingReference: editingReservation?.bookingReference || null,
    };

    navigate("/confirmation", {
      state: {
        reservation: reservationDraft,
      },
    });
  }

  /* =============================================================
     PAGE CONTENT
     ============================================================= */

  return (
    <div className="reservation-page">
      {/* PAGE BANNER */}

      <section className="page-banner">
        <div className="container page-banner__inner">
          <p className="eyebrow">Your Aurelia Experience</p>

          <h1>Reserve Your Stay</h1>

          <p>
            Discover exceptional comfort and make your next stay unforgettable.
          </p>
        </div>
      </section>

      {/* RESERVATION CONTENT */}

      <section className="reservation">
        <div className="container reservation__grid">
          {/* LEFT COLUMN: RESERVATION FORM */}

          <div className="reservation__form-col">
            <form
              className="reservation-form"
              noValidate
              onSubmit={handleSubmit}
            >
              {/* ROOM SELECTION */}

              <h2 className="form-section-heading">
                <span className="form-section-number">01</span>
                Select Your Room
              </h2>

              <div className="form-group">
                <RoomSelect
                  rooms={rooms}
                  selectedId={formData.roomId}
                  onSelect={handleRoomSelect}
                />

                {errors.roomId && (
                  <p className="field-error">{errors.roomId}</p>
                )}
              </div>

              {/* STAY DETAILS */}

              <h2 className="form-section-heading form-section-heading--spaced">
                <span className="form-section-number">02</span>
                Stay Details
              </h2>

              <div className="form-grid-2">
                {/* CHECK-IN */}

                <div className="form-group">
                  <label htmlFor="res-checkin">Check-in Date</label>

                  <CustomDatePicker
                    id="res-checkin"
                    selected={formData.checkIn}
                    onChange={handleCheckInChange}
                    minDate={getToday()}
                  />

                  {errors.checkIn && (
                    <p className="field-error">{errors.checkIn}</p>
                  )}
                </div>

                {/* CHECK-OUT */}

                <div className="form-group">
                  <label htmlFor="res-checkout">Check-out Date</label>

                  <CustomDatePicker
                    id="res-checkout"
                    selected={formData.checkOut}
                    onChange={(date) =>
                      updateField("checkOut", normalizeDate(date))
                    }
                    minDate={minCheckOut}
                  />

                  {errors.checkOut && (
                    <p className="field-error">{errors.checkOut}</p>
                  )}
                </div>
              </div>

              {/* GUEST COUNT */}

              <div className="form-group">
                <label htmlFor="res-guests">Number of Guests</label>

                <GuestSelector
                  id="res-guests"
                  value={formData.guests}
                  onChange={handleGuestChange}
                  maxGuests={maxGuests}
                />

                {errors.guests && (
                  <p className="field-error">{errors.guests}</p>
                )}
              </div>

              {/* GUEST INFORMATION */}

              <h2 className="form-section-heading form-section-heading--spaced">
                <span className="form-section-number">03</span>
                Guest Information
              </h2>

              {/* FULL NAME */}

              <div className="form-group">
                <label htmlFor="res-fullname">Full Name</label>

                <input
                  type="text"
                  id="res-fullname"
                  name="fullname"
                  placeholder="Enter your full name"
                  autoComplete="name"
                  value={formData.fullname}
                  onChange={handleInputChange}
                  aria-invalid={Boolean(errors.fullname)}
                  required
                />

                {errors.fullname && (
                  <p className="field-error">{errors.fullname}</p>
                )}
              </div>

              <div className="form-grid-2">
                {/* EMAIL ADDRESS */}

                <div className="form-group">
                  <label htmlFor="res-email">Email Address</label>

                  <input
                    type="email"
                    id="res-email"
                    name="email"
                    placeholder="Enter your email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    aria-invalid={Boolean(errors.email)}
                    required
                  />

                  {errors.email && (
                    <p className="field-error">{errors.email}</p>
                  )}
                </div>

                {/* CONTACT NUMBER */}

                <div className="form-group">
                  <label htmlFor="res-phone">Contact Number</label>

                  <input
                    type="tel"
                    id="res-phone"
                    name="phone"
                    placeholder="e.g. 0917 123 4567"
                    autoComplete="tel"
                    value={formData.phone}
                    onChange={handleInputChange}
                    aria-invalid={Boolean(errors.phone)}
                    required
                  />

                  {errors.phone && (
                    <p className="field-error">{errors.phone}</p>
                  )}
                </div>
              </div>

              {/* SPECIAL REQUESTS */}

              <div className="form-group">
                <label htmlFor="res-requests">
                  Special Requests{" "}
                  <span className="field-optional">(Optional)</span>
                </label>

                <textarea
                  id="res-requests"
                  name="specialRequests"
                  rows={4}
                  maxLength={500}
                  placeholder="Let us know how we can make your stay more comfortable."
                  value={formData.specialRequests}
                  onChange={handleInputChange}
                />
              </div>

              {/* TERMS AND CONDITIONS */}

              <label className="checkbox checkbox--terms">
                <input
                  type="checkbox"
                  name="terms"
                  checked={formData.terms}
                  onChange={handleInputChange}
                  aria-invalid={Boolean(errors.terms)}
                  required
                />

                <span>
                  I agree to the{" "}
                  <a
                    href="#"
                    className="link-muted"
                    onClick={handlePolicyClick}
                  >
                    Terms and Conditions
                  </a>{" "}
                  and{" "}
                  <a
                    href="#"
                    className="link-muted"
                    onClick={handlePolicyClick}
                  >
                    Cancellation Policy
                  </a>
                  .
                </span>
              </label>

              {errors.terms && <p className="field-error">{errors.terms}</p>}

              {/* FORM NOTICE */}

              {notice && (
                <div className="form-notice" role="status">
                  <Info size={16} aria-hidden="true" />

                  <span>{notice}</span>
                </div>
              )}

              {/* CONTINUE BUTTON */}

              <button type="submit" className="btn btn-primary btn-block">
                Continue to Confirmation
              </button>
            </form>
          </div>

          {/* RIGHT COLUMN: LIVE BOOKING SUMMARY */}

          <div className="reservation__summary-col">
            <BookingSummary
              room={selectedRoom}
              checkIn={formData.checkIn}
              checkOut={formData.checkOut}
              nights={nights}
              guests={formData.guests}
              total={total}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

export default Reservation;
