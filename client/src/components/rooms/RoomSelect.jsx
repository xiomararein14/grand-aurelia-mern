import { Check, Users } from "lucide-react";
import { formatPHP } from "../../data/rooms.js";

function RoomSelect({ rooms, selectedId, onSelect }) {
  return (
    <div className="room-select" role="group" aria-label="Room selection">
      {rooms.map((room) => {
        const active = room.id === selectedId;

        return (
          <button
            key={room.id}
            type="button"
            aria-pressed={active}
            className={`room-option${active ? " room-option--active" : ""}`}
            onClick={() => onSelect(room.id)}
          >
            {/* ROOM IMAGE */}

            <div className="room-option__visual">
              <img
                src={room.image}
                alt={room.name}
                className="room-option__image"
              />

              {active && (
                <span className="room-option__selected">
                  <Check size={14} strokeWidth={2.5} />
                </span>
              )}
            </div>

            {/* ROOM INFORMATION */}

            <div className="room-option__body">
              <h4>{room.name}</h4>

              <p className="room-option__meta">
                <Users size={14} strokeWidth={1.5} />
                Up to {room.capacity} Guests
              </p>

              <p className="room-option__price">
                {formatPHP(room.price)}
                <span> / night</span>
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}

export default RoomSelect;
