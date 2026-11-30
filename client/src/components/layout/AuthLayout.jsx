import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import BrandMark from "./BrandMark.jsx";

function AuthLayout({ backgroundImage, panelWide = false, children }) {
  return (
    <main className="auth-layout">
      {/* FULL-SCREEN BACKGROUND */}

      <div className="auth-visual" aria-hidden="true">
        <img src={backgroundImage} alt="" className="auth-visual__image" />

        <div className="auth-visual__overlay" />
      </div>

      {/* BACK TO HOME */}

      <Link to="/" className="auth-back">
        <ArrowLeft size={17} strokeWidth={1.5} />
        <span>Back to Home</span>
      </Link>

      {/* LEFT-SIDE EDITORIAL CONTENT */}

      <div className="auth-intro">
        <div className="auth-intro__divider" aria-hidden="true" />

        <p className="auth-intro__eyebrow">The Aurelia Experience</p>

        <h2 className="auth-intro__title">
          Your exceptional
          <br />
          stay begins here.
        </h2>

        <p className="auth-intro__description">
          Timeless elegance. Thoughtful hospitality.
        </p>
      </div>

      {/* FROSTED-GLASS PANEL */}

      <section className="auth-panel">
        <div
          className={`auth-panel__inner${
            panelWide ? " auth-panel__inner--wide" : ""
          }`}
        >
          {/* HOTEL BRAND */}

          <Link to="/" className="brand" aria-label="Grand Aurelia Hotel Home">
            <BrandMark />
            <span className="brand__name">Grand Aurelia</span>
          </Link>

          <div className="auth-panel__divider" aria-hidden="true" />

          {/* PAGE CONTENT */}

          {children}
        </div>
      </section>
    </main>
  );
}

export default AuthLayout;
