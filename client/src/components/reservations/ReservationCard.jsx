import { useState } from "react";
import {
  CalendarDays,
  Users,
  Moon,
  PencilLine,
  XCircle,
  Trash2,
  ChevronDown,
} from "lucide-react";

import { formatDate } from "../../utils/formatDate.js";
import { formatPHP } from "../../data/rooms.js";

const STATUS_LABEL = {
  upcoming: "Upcoming",
  completed: "Completed",
  cancelled: "Cancelled",
};

function ReservationCard({ reservation, onEdit, onCancel, onDelete }) {
  const [expanded, setExpanded] = useState(false);

  const isUpcoming = reservation.status === "upcoming";
  const isCancelled = reservation.status === "cancelled";

  return (
    <article className="reservation-card">
      <div className="reservation-card__main">
        {/* ROOM IMAGE */}
        <div className="reservation-card__visual">
          <img
            src={reservation.roomImage}
            alt={reservation.roomName}
            className="reservation-card__image"
          />

          {reservation.isSample && (
            <span className="sample-badge">Sample Data</span>
          )}
        </div>

        {/* RESERVATION INFORMATION */}
        <div className="reservation-card__info">
          <div className="reservation-card__heading">
            <div>
              <p className="reservation-card__ref">
                Booking Reference: {reservation.bookingReference}
              </p>

              <h3>{reservation.roomName}</h3>
            </div>

            <span
              className={`status-badge status-badge--${reservation.status}`}
            >
              {STATUS_LABEL[reservation.status]}
            </span>
          </div>

          {/* STAY DETAILS */}
          <div className="reservation-card__meta">
            <span>
              <CalendarDays size={16} strokeWidth={1.5} />
              {formatDate(reservation.checkIn)}
              {" – "}
              {formatDate(reservation.checkOut)}
            </span>

            <span>
              <Moon size={16} strokeWidth={1.5} />
              {reservation.nights}{" "}
              {reservation.nights === 1 ? "Night" : "Nights"}
            </span>

            <span>
              <Users size={16} strokeWidth={1.5} />
              {reservation.guests}{" "}
              {reservation.guests === 1 ? "Guest" : "Guests"}
            </span>
          </div>

          {/* TOTAL AMOUNT */}
          <div className="reservation-card__price">
            <p>Estimated Total</p>

            <h4>{formatPHP(reservation.totalAmount)}</h4>
          </div>

          {/* ACTION BUTTONS */}
          <div className="reservation-card__actions">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              aria-controls={`details-${reservation.id}`}
            >
              {expanded ? "Hide Details" : "View Details"}

              <ChevronDown
                size={16}
                className={expanded ? "icon-rotated" : ""}
              />
            </button>

            {isUpcoming && (
              <>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onEdit(reservation)}
                >
                  <PencilLine size={15} strokeWidth={1.5} />
                  Edit Reservation
                </button>

                <button
                  type="button"
                  className="btn-link btn-link--danger"
                  onClick={() => onCancel(reservation)}
                >
                  <XCircle size={16} strokeWidth={1.5} />
                  Cancel Reservation
                </button>
              </>
            )}

            {isCancelled && (
              <button
                type="button"
                className="btn-link btn-link--danger"
                onClick={() => onDelete(reservation)}
              >
                <Trash2 size={16} strokeWidth={1.5} />
                Delete Record
              </button>
            )}
          </div>
        </div>
      </div>

      {/* EXPANDABLE GUEST DETAILS */}
      {expanded && (
        <div
          className="reservation-card__expanded"
          id={`details-${reservation.id}`}
        >
          <h4>Reservation Details</h4>

          <dl className="reservation-card__details">
            <div>
              <dt>Full Name</dt>
              <dd>{reservation.guestInfo.fullName}</dd>
            </div>

            <div>
              <dt>Email Address</dt>
              <dd>{reservation.guestInfo.email}</dd>
            </div>

            <div>
              <dt>Contact Number</dt>
              <dd>{reservation.guestInfo.phone}</dd>
            </div>

            <div>
              <dt>Nightly Rate</dt>
              <dd>{formatPHP(reservation.pricePerNight)}</dd>
            </div>

            <div className="reservation-card__requests">
              <dt>Special Requests</dt>
              <dd>
                {reservation.guestInfo.specialRequests || "None specified"}
              </dd>
            </div>
          </dl>
        </div>
      )}
    </article>
  );
}

export default ReservationCard;
