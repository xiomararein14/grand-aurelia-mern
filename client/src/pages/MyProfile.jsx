import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Phone,
  PencilLine,
  Check,
  X,
  Lock,
  CalendarDays,
  Info,
  LogOut,
} from "lucide-react";

function validate({ fullName, email, phone }) {
  const errors = {};

  if (!fullName.trim()) {
    errors.fullName = "Full name is required.";
  }

  if (!email.trim()) {
    errors.email = "Email address is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  const phoneDigits = phone.replace(/\D/g, "");

  if (!phone.trim()) {
    errors.phone = "Contact number is required.";
  } else if (
    !/^\+?[\d\s()-]+$/.test(phone.trim()) ||
    phoneDigits.length < 7 ||
    phoneDigits.length > 15
  ) {
    errors.phone = "Enter a valid contact number.";
  }

  return errors;
}

function getInitials(fullName) {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function MyProfile({ profile, setProfile, onLogout }) {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(profile);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [securityNotice, setSecurityNotice] = useState("");

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: undefined,
    }));
  }

  function handleEditClick() {
    setFormData({ ...profile });
    setErrors({});
    setSuccessMessage("");
    setIsEditing(true);
  }

  function handleCancel() {
    setFormData({ ...profile });
    setErrors({});
    setIsEditing(false);
  }

  function handleSave(e) {
    e.preventDefault();

    const validationErrors = validate(formData);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    setProfile((prev) => ({
      ...prev,
      fullName: formData.fullName.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
    }));

    setIsEditing(false);
    setSuccessMessage(
      "Profile updated locally. Changes are not saved to the account service.",
    );
  }

  function handleChangePasswordClick() {
    setSecurityNotice(
      "Password changes will be available once account authentication is connected to the backend.",
    );
  }

  function handleLogoutClick() {
    onLogout();
    navigate("/", { replace: true });
  }

  return (
    <div className="my-profile-page">
      <section className="page-banner">
        <div className="container page-banner__inner">
          <p className="eyebrow">Your Aurelia Experience</p>
          <h1>My Profile</h1>
          <p>View and manage your account information.</p>
        </div>
      </section>

      <section className="my-profile">
        <div className="container profile-grid">
          {/* PROFILE SIDEBAR */}

          <aside className="profile-sidebar">
            {profile.isSample && (
              <span className="sample-badge--inline">Preview Mode</span>
            )}

            <div className="profile-avatar" aria-hidden="true">
              {getInitials(profile.fullName)}
            </div>

            <h2>{profile.fullName}</h2>

            <span className="profile-sidebar__label">Guest Account</span>

            <nav className="profile-nav" aria-label="Account">
              <Link to="/my-reservations" className="profile-nav__link">
                <CalendarDays size={18} strokeWidth={1.5} />
                My Reservations
              </Link>

              <button
                type="button"
                className="profile-nav__link"
                onClick={handleLogoutClick}
              >
                <LogOut size={18} strokeWidth={1.5} />
                Log Out
              </button>
            </nav>
          </aside>

          {/* PROFILE CONTENT */}

          <div className="profile-content">
            {/* PERSONAL INFORMATION */}

            <div className="profile-card">
              <div className="profile-card__header">
                <h3>
                  <User size={21} strokeWidth={1.5} />
                  Personal Information
                </h3>

                {!isEditing && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={handleEditClick}
                  >
                    <PencilLine size={16} strokeWidth={1.5} />
                    Edit Profile
                  </button>
                )}
              </div>

              {successMessage && !isEditing && (
                <div className="form-notice" role="status">
                  <Info size={16} aria-hidden="true" />
                  <span>{successMessage}</span>
                </div>
              )}

              {!isEditing ? (
                <dl>
                  <div className="profile-view-row">
                    <dt>
                      <User size={16} strokeWidth={1.5} />
                      Full Name
                    </dt>
                    <dd>{profile.fullName}</dd>
                  </div>

                  <div className="profile-view-row">
                    <dt>
                      <Mail size={16} strokeWidth={1.5} />
                      Email Address
                    </dt>
                    <dd>{profile.email || "Not available"}</dd>
                  </div>

                  <div className="profile-view-row">
                    <dt>
                      <Phone size={16} strokeWidth={1.5} />
                      Contact Number
                    </dt>
                    <dd>{profile.phone || "Not provided"}</dd>
                  </div>
                </dl>
              ) : (
                <form noValidate onSubmit={handleSave}>
                  <div className="form-group">
                    <label htmlFor="profile-fullname">Full Name</label>

                    <input
                      type="text"
                      id="profile-fullname"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      autoComplete="name"
                      required
                      aria-invalid={Boolean(errors.fullName)}
                      aria-describedby={
                        errors.fullName ? "profile-fullname-error" : undefined
                      }
                    />

                    {errors.fullName && (
                      <p id="profile-fullname-error" className="field-error">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="profile-email">Email Address</label>

                    <input
                      type="email"
                      id="profile-email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      autoComplete="email"
                      required
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={
                        errors.email ? "profile-email-error" : undefined
                      }
                    />

                    {errors.email && (
                      <p id="profile-email-error" className="field-error">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="profile-phone">Contact Number</label>

                    <input
                      type="tel"
                      id="profile-phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      autoComplete="tel"
                      required
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={
                        errors.phone ? "profile-phone-error" : undefined
                      }
                    />

                    {errors.phone && (
                      <p id="profile-phone-error" className="field-error">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div className="profile-form-actions">
                    <button type="submit" className="btn btn-primary">
                      <Check size={16} strokeWidth={1.5} />
                      Save Changes
                    </button>

                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={handleCancel}
                    >
                      <X size={16} strokeWidth={1.5} />
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* ACCOUNT SECURITY */}

            <div className="profile-card">
              <div className="profile-card__header">
                <h3>
                  <Lock size={21} strokeWidth={1.5} />
                  Account Security
                </h3>
              </div>

              {securityNotice && (
                <div className="form-notice" role="status">
                  <Info size={16} aria-hidden="true" />
                  <span>{securityNotice}</span>
                </div>
              )}

              <div className="profile-security__row">
                <p>
                  Manage your password to keep your account safe and secure.
                </p>

                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={handleChangePasswordClick}
                >
                  <Lock size={16} strokeWidth={1.5} />
                  Change Password
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default MyProfile;
