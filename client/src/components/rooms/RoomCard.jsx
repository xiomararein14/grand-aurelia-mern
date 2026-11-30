import { Link } from "react-router-dom";
import { formatPHP } from "../../data/rooms.js";

function RoomCard({ room, index }) {
  return (
    <article className="room-card">
      <div className="room-card__media">
        <img
          src={room.image}
          alt={`${room.name} at Grand Aurelia Hotel`}
          className="room-card__image"
        />
        <span className="room-card__index">{String(index + 1).padStart(2, "0")}</span>
      </div>
      <div className="room-card__body">
        <h3>{room.name}</h3>
        <p className="room-card__desc">{room.description}</p>
        <p className="room-card__meta">Up to {room.capacity} Guests</p>
        <div className="room-card__footer">
          <p className="room-card__price">
            {formatPHP(room.price)} <span>/ night</span>
          </p>
          <Link to="/reservation" className="btn btn-outline">Reserve Now</Link>
        </div>
      </div>
    </article>
  );
}

export default RoomCard;