import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CalendarX, Plus, Info } from "lucide-react";

import ReservationCard from "../components/reservations/ReservationCard.jsx";
import ConfirmDialog from "../components/ui/ConfirmDialog.jsx";

const FILTERS = [
  { id: "all", label: "All Reservations" },
  { id: "upcoming", label: "Upcoming" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
];

function MyReservations({ reservations, setReservations }) {
  const navigate = useNavigate();

  const [activeFilter, setActiveFilter] = useState("all");
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState("");

  const filteredReservations =
    activeFilter === "all"
      ? reservations
      : reservations.filter((r) => r.status === activeFilter);

  // EDIT RESERVATION
  function handleEdit(reservation) {
    navigate("/reservation", {
      state: {
        reservation,
        source: "my-reservations",
      },
    });
  }

  // REQUEST CANCELLATION
  function requestCancel(reservation) {
    if (reservation.status !== "upcoming") return;

    setDialog({
      type: "cancel",
      reservation,
    });
  }

  // REQUEST DELETION
  function requestDelete(reservation) {
    if (reservation.status !== "cancelled") return;

    setDialog({
      type: "delete",
      reservation,
    });
  }

  // CONFIRM SELECTED ACTION
  function handleConfirmDialog() {
    if (!dialog) return;

    const reservationId = dialog.reservation.id;

    if (dialog.type === "cancel") {
      setReservations((prev) =>
        prev.map((reservation) =>
          reservation.id === reservationId && reservation.status === "upcoming"
            ? {
                ...reservation,
                status: "cancelled",
              }
            : reservation,
        ),
      );

      setActiveFilter("all");

      setNotice(
        "Reservation cancelled locally. Changes are not saved to the booking service.",
      );
    }

    if (dialog.type === "delete") {
      setReservations((prev) =>
        prev.filter(
          (reservation) =>
            reservation.id !== reservationId ||
            reservation.status !== "cancelled",
        ),
      );

      setActiveFilter("all");

      setNotice(
        "Reservation record removed locally. Changes are not saved to the booking service.",
      );
    }

    setDialog(null);
  }

  return (
    <div className="my-reservations-page">
      {/* PAGE BANNER */}
      <section className="page-banner">
        <div className="container page-banner__inner">
          <p className="eyebrow">Your Aurelia Experience</p>

          <h1>My Reservations</h1>

          <p>Manage your upcoming stays and reservation history.</p>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <section className="my-reservations">
        <div className="container">
          {/* SECTION HEADER */}
          <div className="my-reservations__heading">
            <div>
              <h2>Your Reservations</h2>

              <p>View and manage your stays at Grand Aurelia.</p>
            </div>

            <Link to="/reservation" className="btn btn-primary">
              <Plus size={18} strokeWidth={1.5} />
              Book a Stay
            </Link>
          </div>

          {/* BOOKING SERVICE NOTICE */}
          <div className="reservations-demo-notice">
            <Info size={17} strokeWidth={1.5} />

            <p>
              The booking service is not yet connected. Your actual reservations
              will appear here once the service is available.
            </p>
          </div>

          {/* FILTERS */}
          <div
            className="reservation-filters"
            role="group"
            aria-label="Filter reservations"
          >
            {FILTERS.map((filter) => (
              <button
                key={filter.id}
                type="button"
                aria-pressed={activeFilter === filter.id}
                className={`filter-chip ${
                  activeFilter === filter.id ? "filter-chip--active" : ""
                }`}
                onClick={() => {
                  setActiveFilter(filter.id);
                  setNotice("");
                }}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {/* ACTION NOTIFICATION */}
          {notice && (
            <div className="reservations-action-notice" role="status">
              <Info size={17} />
              <span>{notice}</span>
            </div>
          )}

          {/* RESERVATION LIST */}
          {filteredReservations.length > 0 ? (
            <div className="reservations-list">
              {filteredReservations.map((reservation) => (
                <ReservationCard
                  key={reservation.id}
                  reservation={reservation}
                  onEdit={handleEdit}
                  onCancel={requestCancel}
                  onDelete={requestDelete}
                />
              ))}
            </div>
          ) : (
            <div className="reservations-empty">
              <CalendarX size={44} strokeWidth={1.2} />

              <h3>
                {activeFilter === "all"
                  ? "No Reservations Yet"
                  : `No ${
                      FILTERS.find((filter) => filter.id === activeFilter)
                        ?.label
                    } Reservations`}
              </h3>

              <p>
                {activeFilter === "all"
                  ? "Your reservation history will appear here once you have booked a stay."
                  : "There are currently no reservations under this category."}
              </p>

              {activeFilter === "all" ? (
                <Link to="/reservation" className="btn btn-primary">
                  <Plus size={17} />
                  Book a Stay
                </Link>
              ) : (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setActiveFilter("all")}
                >
                  View All Reservations
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* CONFIRMATION DIALOG */}
      <ConfirmDialog
        open={Boolean(dialog)}
        title={
          dialog?.type === "cancel"
            ? "Cancel this reservation?"
            : "Delete this record?"
        }
        message={
          dialog?.type === "cancel"
            ? `Are you sure you want to cancel reservation ${dialog?.reservation.bookingReference}?`
            : `Are you sure you want to remove reservation ${dialog?.reservation.bookingReference} from the list?`
        }
        confirmLabel={
          dialog?.type === "cancel" ? "Cancel Reservation" : "Delete Record"
        }
        tone="danger"
        onConfirm={handleConfirmDialog}
        onCancel={() => setDialog(null)}
      />
    </div>
  );
}

export default MyReservations;
