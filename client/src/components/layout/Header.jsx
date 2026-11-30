import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import BrandMark from "./BrandMark.jsx";
import AccountDropdown from "./AccountDropdown.jsx";

function Header({ isLoggedIn, profile, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const close = () => setMenuOpen(false);

  const linkClass = ({ isActive }) => `nav-link${isActive ? " active" : ""}`;

  return (
    <header className="site-header">
      <div className="site-header__inner container">
        {/* HOTEL BRAND */}

        <Link to="/" className="brand" onClick={close}>
          <BrandMark />
          <span className="brand__name">Grand Aurelia</span>
        </Link>

        {/* MOBILE NAVIGATION TOGGLE */}

        <button
          type="button"
          className="nav-toggle"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="nav-toggle__bar" />
          <span className="nav-toggle__bar" />
          <span className="nav-toggle__bar" />
        </button>

        {/* MAIN NAVIGATION */}

        <nav
          id="primary-navigation"
          className={`main-nav${menuOpen ? " main-nav--open" : ""}`}
          aria-label="Primary"
        >
          <NavLink to="/" end className={linkClass} onClick={close}>
            Home
          </NavLink>

          <Link to="/#rooms" className="nav-link" onClick={close}>
            Rooms &amp; Suites
          </Link>

          <Link to="/#about" className="nav-link" onClick={close}>
            About Us
          </Link>

          <Link to="/#contact" className="nav-link" onClick={close}>
            Contact
          </Link>

          {/* ACCOUNT NAVIGATION */}

          {isLoggedIn ? (
            <AccountDropdown
              profile={profile}
              onLogout={onLogout}
              onNavigate={close}
            />
          ) : (
            <NavLink to="/login" className={linkClass} onClick={close}>
              Log In
            </NavLink>
          )}

          {/* RESERVATION BUTTON */}

          <Link
            to="/reservation"
            className="btn btn-primary nav-cta"
            onClick={close}
          >
            Book Your Stay
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default Header;
