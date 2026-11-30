import { CalendarDays, Users, Moon, ShieldCheck } from "lucide-react";
import { formatPHP } from "../../data/rooms.js";

/* DATE FORMATTING */

function formatDate(date) {
  if (!date) return "To be selected";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "To be selected";
  }

  return new Intl.DateTimeFormat("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsedDate);
}

/* BOOKING SUMMARY COMPONENT */

function BookingSummary({ room, checkIn, checkOut, nights, guests, total }) {
  return (
    <aside className="booking-summary">
      {/* ROOM IMAGE */}

      <img
        src={room.image}
        alt={room.name}
        className="booking-summary__image"
      />

      <div className="booking-summary__body">
        {/* ROOM INFORMATION */}

        <p className="eyebrow">Your Stay at Grand Aurelia</p>

        <h3>Booking Summary</h3>

        <div className="booking-summary__room">
          <h4>{room.name}</h4>

          <p className="booking-summary__desc">{room.description}</p>

          <p className="booking-summary__meta">
            <Users size={15} strokeWidth={1.5} />
            Up to {room.capacity} Guests
          </p>
        </div>

        {/* BOOKING BREAKDOWN */}

        <dl className="booking-summary__breakdown">
          <div className="booking-summary__row">
            <dt>
              <CalendarDays size={16} strokeWidth={1.5} />
              Check-in
            </dt>
            <dd>{formatDate(checkIn)}</dd>
          </div>

          <div className="booking-summary__row">
            <dt>
              <CalendarDays size={16} strokeWidth={1.5} />
              Check-out
            </dt>
            <dd>{formatDate(checkOut)}</dd>
          </div>

          <div className="booking-summary__row">
            <dt>
              <Users size={16} strokeWidth={1.5} />
              Guests
            </dt>
            <dd>
              {guests} {guests === 1 ? "Guest" : "Guests"}
            </dd>
          </div>

          <div className="booking-summary__row">
            <dt>
              <Moon size={16} strokeWidth={1.5} />
              Duration
            </dt>
            <dd>
              {nights > 0
                ? `${nights} ${nights === 1 ? "Night" : "Nights"}`
                : "To be selected"}
            </dd>
          </div>

          <div className="booking-summary__row">
            <dt>Nightly Rate</dt>
            <dd>{formatPHP(room.price)}</dd>
          </div>

          {/* ESTIMATED TOTAL */}

          <div className="booking-summary__row booking-summary__row--total">
            <dt>Estimated Total</dt>

            <dd aria-live="polite">{nights > 0 ? formatPHP(total) : "—"}</dd>
          </div>
        </dl>

        {/* BOOKING NOTE */}

        <div className="booking-summary__note">
          <ShieldCheck size={20} strokeWidth={1.5} />

          <p>
            Review your stay details before proceeding. No payment is required
            at this stage.
          </p>
        </div>
      </div>
    </aside>
  );
}

export default BookingSummary;
