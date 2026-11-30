import { Link } from "react-router-dom";
import { MapPin, Phone, Mail } from "lucide-react";
import BrandMark from "./BrandMark.jsx";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          {/* HOTEL BRAND */}

          <div className="footer-brand">
            <Link to="/" className="brand">
              <BrandMark />
              <span className="brand__name">Grand Aurelia</span>
            </Link>

            <p className="footer-brand__tagline">
              A sanctuary of refined comfort and timeless hospitality.
            </p>

            <p className="footer-brand__established">Established 2020</p>
          </div>

          {/* NAVIGATION */}

          <nav className="footer-links" aria-label="Footer">
            <h4>Explore</h4>

            <Link to="/">Home</Link>
            <a href="/#rooms">Rooms &amp; Suites</a>
            <a href="/#about">About Us</a>
            <a href="/#contact">Contact</a>
          </nav>

          {/* CONTACT INFORMATION */}

          <div className="footer-contact">
            <h4>Reach Us</h4>

            <div className="footer-contact__item">
              <MapPin size={17} strokeWidth={1.5} aria-hidden="true" />
              <p>Makati City, Philippines</p>
            </div>

            <div className="footer-contact__item">
              <Phone size={17} strokeWidth={1.5} aria-hidden="true" />
              <a href="tel:+63288881234">+63 2 8888 1234</a>
            </div>

            <div className="footer-contact__item">
              <Mail size={17} strokeWidth={1.5} aria-hidden="true" />
              <a href="mailto:reservations@grandaurelia.com">
                reservations@grandaurelia.com
              </a>
            </div>
          </div>

          {/* GUEST INFORMATION */}

          <div className="footer-hours">
            <h4>Guest Information</h4>

            <p>Check-in: 2:00 PM</p>
            <p>Check-out: 12:00 PM</p>
            <p>24/7 Guest Assistance</p>
          </div>
        </div>

        {/* COPYRIGHT */}

        <div className="site-footer__bottom">
          <p>
            &copy; {new Date().getFullYear()} Grand Aurelia Hotel. All rights
            reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
