import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, User, CalendarDays, LogOut } from "lucide-react";

function getInitials(fullName = "") {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function AccountDropdown({ profile, onLogout, onNavigate }) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);
  const triggerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleClickOutside);

    return () => {
      document.removeEventListener("pointerdown", handleClickOutside);
    };
  }, []);

  function handleKeyDown(event) {
    if (event.key === "Escape" && open) {
      setOpen(false);
      triggerRef.current?.focus();
    }
  }

  function closeAll() {
    setOpen(false);
    onNavigate?.();
  }

  function handleLogoutClick() {
    closeAll();
    onLogout();
    navigate("/", { replace: true });
  }

  return (
    <div
      className="account-dropdown"
      ref={dropdownRef}
      onKeyDown={handleKeyDown}
    >
      {/* ACCOUNT TRIGGER */}

      <button
        ref={triggerRef}
        type="button"
        className="account-dropdown__trigger"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="account-dropdown-panel"
      >
        <User size={18} strokeWidth={1.5} aria-hidden="true" />

        <span className="account-dropdown__name">My Account</span>

        <ChevronDown
          size={15}
          className={open ? "icon-rotated" : ""}
          aria-hidden="true"
        />
      </button>

      {/* DROPDOWN PANEL */}

      <div
        id="account-dropdown-panel"
        className="account-dropdown__menu"
        hidden={!open}
      >
        {/* GUEST INFORMATION */}

        <div className="account-dropdown__header">
          <div className="account-dropdown__avatar" aria-hidden="true">
            {getInitials(profile.fullName)}
          </div>

          <div className="account-dropdown__guest">
            <p className="account-dropdown__fullname">{profile.fullName}</p>

            <span className="account-dropdown__label">Guest Account</span>
          </div>
        </div>

        {/* ACCOUNT LINKS */}

        <Link
          to="/my-profile"
          className="account-dropdown__item"
          onClick={closeAll}
        >
          <User size={17} strokeWidth={1.5} aria-hidden="true" />
          My Profile
        </Link>

        <Link
          to="/my-reservations"
          className="account-dropdown__item"
          onClick={closeAll}
        >
          <CalendarDays size={17} strokeWidth={1.5} aria-hidden="true" />
          My Reservations
        </Link>

        {/* LOG OUT */}

        <button
          type="button"
          className="account-dropdown__item account-dropdown__item--danger"
          onClick={handleLogoutClick}
        >
          <LogOut size={17} strokeWidth={1.5} aria-hidden="true" />
          Log Out
        </button>
      </div>
    </div>
  );
}

export default AccountDropdown;
