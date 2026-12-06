import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Info } from "lucide-react";

import AuthLayout from "../components/layout/AuthLayout.jsx";
import PasswordField from "../components/ui/PasswordField.jsx";
import loginBg from "../assets/images/login-bg.jpg";

/* FORM VALIDATION */

function validate({ email, password }) {
  const errors = {};

  if (!email.trim()) {
    errors.email = "Email address is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!password) {
    errors.password = "Password is required.";
  } else if (password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  }

  return errors;
}

function Login({ onLogin }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    remember: false,
  });

  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");

  /* HANDLE INPUT CHANGES */

  function handleChange(e) {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: undefined,
    }));

    setNotice("");
  }

  /* HANDLE FORM SUBMISSION */

  function handleSubmit(e) {
    e.preventDefault();

    const validationErrors = validate(formData);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setNotice("");
      return;
    }

    // Temporary frontend authentication for preview only.
    // TODO: Replace with the existing backend authentication API.

    if (
      formData.email.trim().toLowerCase() !== "maria@example.com" ||
      formData.password !== "Demo1234"
    ) {
      setNotice("Please use the provided demo account credentials.");
      return;
    }

    onLogin();

    const redirectTarget = location.state?.from;

    navigate(redirectTarget?.pathname || "/", {
      state: redirectTarget?.state,
      replace: true,
    });
  }

  return (
    <AuthLayout backgroundImage={loginBg}>
      {/* LOGIN HEADER */}

      <header className="auth-panel__header">
        <h1>Welcome Back</h1>
        <p>Log in to continue your Grand Aurelia experience.</p>
      </header>

      {/* TEMPORARY AUTHENTICATION NOTICE */}

      <div className="form-notice">
        <Info size={16} aria-hidden="true" />

        <div>
          <strong>Preview Mode</strong>
          <p>Authentication service is not yet connected.</p>
          <p>Email: maria@example.com</p>
          <p>Password: Demo1234</p>
        </div>
      </div>

      {/* FORM NOTIFICATION */}

      {notice && (
        <div className="form-notice" role="status">
          <Info size={16} aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {/* LOGIN FORM */}

      <form className="auth-form" noValidate onSubmit={handleSubmit}>
        {/* EMAIL ADDRESS */}

        <div className="form-group">
          <label htmlFor="login-email">Email Address</label>

          <input
            type="email"
            id="login-email"
            name="email"
            placeholder="Enter your email address"
            autoComplete="email"
            value={formData.email}
            onChange={handleChange}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            required
          />

          {errors.email && (
            <p className="field-error" id="login-email-error">
              {errors.email}
            </p>
          )}
        </div>

        {/* PASSWORD */}

        <PasswordField
          id="login-password"
          name="password"
          label="Password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Enter your password"
          autoComplete="current-password"
          error={errors.password}
        />

        {/* REMEMBER ME AND FORGOT PASSWORD */}

        <div className="form-row">
          <label className="checkbox">
            <input
              type="checkbox"
              name="remember"
              checked={formData.remember}
              onChange={handleChange}
              disabled
            />

            <span>Remember me</span>
          </label>

          <button
            type="button"
            className="link-muted"
            style={{
              background: "none",
              border: "none",
              padding: 0,
              cursor: "pointer",
              font: "inherit",
              fontWeight: 600,
            }}
            onClick={() =>
              setNotice("Password recovery is currently unavailable.")
            }
          >
            Forgot password?
          </button>
        </div>

        {/* LOGIN BUTTON */}

        <button type="submit" className="btn btn-primary btn-block">
          Log In
        </button>
      </form>

      {/* SIGN UP LINK */}

      <p className="auth-switch">
        Don&apos;t have an account?{" "}
        <Link to="/signup" className="link-muted">
          Sign Up
        </Link>
      </p>
    </AuthLayout>
  );
}

export default Login;
