import { useState, useEffect, useRef } from "react";

function GuestSelector({ id, value = 2, onChange, maxGuests = 4 }) {
  const [isOpen, setIsOpen] = useState(false);
  const selectorRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        selectorRef.current &&
        !selectorRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div
      className="guest-selector"
      ref={selectorRef}
      onKeyDown={(event) => {
        if (event.key === "Escape") setIsOpen(false);
      }}
    >
      <button
        id={id}
        type="button"
        className="guest-selector__trigger"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
      >
        <span>
          {value} {value === 1 ? "Guest" : "Guests"}
        </span>

        <span className="guest-selector__arrow">
          {isOpen ? "⌃" : "⌄"}
        </span>
      </button>

      {isOpen && (
        <div className="guest-selector__dropdown">
          <div className="guest-selector__info">
            <strong>Guests</strong>
            <span>Maximum of {maxGuests} guests</span>
          </div>

          <div className="guest-selector__controls">
            <button
              type="button"
              aria-label="Remove guest"
              disabled={value <= 1}
              onClick={() => onChange(value - 1)}
            >
              −
            </button>

            <span aria-live="polite">{value}</span>

            <button
              type="button"
              aria-label="Add guest"
              disabled={value >= maxGuests}
              onClick={() => onChange(value + 1)}
            >
              +
            </button>
          </div>

          <button
            type="button"
            className="guest-selector__done"
            onClick={() => setIsOpen(false)}
          >
            Done
          </button>
        </div>
      )}
    </div>
  );
}

export default GuestSelector;