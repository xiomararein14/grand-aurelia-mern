import { useState } from "react";
import { Link } from "react-router-dom";
import { Info } from "lucide-react";
import AuthLayout from "../components/layout/AuthLayout.jsx";
import PasswordField from "../components/ui/PasswordField.jsx";
import signupBg from "../assets/images/signup-bg.jpg";

/* FORM VALIDATION */

function validate({ fullname, email, password, confirmPassword, terms }) {
  const errors = {};

  if (!fullname.trim()) {
    errors.fullname = "Full name is required.";
  }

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

  if (!confirmPassword) {
    errors.confirmPassword = "Please confirm your password.";
  } else if (confirmPassword !== password) {
    errors.confirmPassword = "Passwords do not match.";
  }

  if (!terms) {
    errors.terms = "You must agree to the Terms and Conditions to continue.";
  }

  return errors;
}

function Signup() {
  const [formData, setFormData] = useState({
    fullname: "",
    email: "",
    password: "",
    confirmPassword: "",
    terms: false,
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
      ...(name === "password" ? { confirmPassword: undefined } : {}),
    }));

    setNotice("");
  }

  /* HANDLE FORM SUBMISSION */

  function handleSubmit(e) {
    e.preventDefault();

    const validationErrors = validate(formData);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      setNotice(
        "Your details are valid. Account creation will be available once the backend is connected.",
      );
    } else {
      setNotice("");
    }
  }

  /* TEMPORARY POLICY NOTICE */

  function handlePolicyClick(e) {
    e.preventDefault();

    setNotice(
      "Our Terms and Conditions and Privacy Policy will be available soon.",
    );
  }

  return (
    <AuthLayout backgroundImage={signupBg} panelWide>
      {/* SIGN UP HEADER */}

      <header className="auth-panel__header">
        <h1>Create Your Account</h1>
        <p>Begin your exceptional stay with Grand Aurelia.</p>
      </header>

      {/* FORM NOTIFICATION */}

      {notice && (
        <div className="form-notice" role="status">
          <Info size={16} aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {/* SIGN UP FORM */}

      <form className="auth-form" noValidate onSubmit={handleSubmit}>
        {/* FULL NAME */}

        <div className="form-group">
          <label htmlFor="signup-fullname">Full Name</label>

          <input
            type="text"
            id="signup-fullname"
            name="fullname"
            placeholder="Enter your full name"
            autoComplete="name"
            value={formData.fullname}
            onChange={handleChange}
            aria-invalid={Boolean(errors.fullname)}
            aria-describedby={
              errors.fullname ? "signup-fullname-error" : undefined
            }
            required
          />

          {errors.fullname && (
            <p className="field-error" id="signup-fullname-error">
              {errors.fullname}
            </p>
          )}
        </div>

        {/* EMAIL ADDRESS */}

        <div className="form-group">
          <label htmlFor="signup-email">Email Address</label>

          <input
            type="email"
            id="signup-email"
            name="email"
            placeholder="Enter your email address"
            autoComplete="email"
            value={formData.email}
            onChange={handleChange}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "signup-email-error" : undefined}
            required
          />

          {errors.email && (
            <p className="field-error" id="signup-email-error">
              {errors.email}
            </p>
          )}
        </div>

        {/* PASSWORD AND CONFIRM PASSWORD */}

        <div className="form-grid-2">
          <PasswordField
            id="signup-password"
            name="password"
            label="Password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Create password"
            autoComplete="new-password"
            minLength={8}
            error={errors.password}
            hint={!errors.password ? "At least 8 characters." : undefined}
          />

          <PasswordField
            id="signup-confirm-password"
            name="confirmPassword"
            label="Confirm Password"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Confirm password"
            autoComplete="new-password"
            minLength={8}
            error={errors.confirmPassword}
          />
        </div>

        {/* TERMS AND CONDITIONS */}

        <label className="checkbox checkbox--terms">
          <input
            type="checkbox"
            name="terms"
            checked={formData.terms}
            onChange={handleChange}
            aria-invalid={Boolean(errors.terms)}
            aria-describedby={errors.terms ? "signup-terms-error" : undefined}
            required
          />

          <span>
            I agree to the{" "}
            <a href="#" className="link-muted" onClick={handlePolicyClick}>
              Terms and Conditions
            </a>{" "}
            and{" "}
            <a href="#" className="link-muted" onClick={handlePolicyClick}>
              Privacy Policy
            </a>
            .
          </span>
        </label>

        {errors.terms && (
          <p className="field-error" id="signup-terms-error">
            {errors.terms}
          </p>
        )}

        {/* CREATE ACCOUNT BUTTON */}

        <button type="submit" className="btn btn-primary btn-block">
          Create Account
        </button>
      </form>

      {/* LOGIN LINK */}

      <p className="auth-switch">
        Already have an account?{" "}
        <Link to="/login" className="link-muted">
          Log In
        </Link>
      </p>
    </AuthLayout>
  );
}

export default Signup;
