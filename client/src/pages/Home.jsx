import { useState } from "react";
import { Link } from "react-router-dom";
import RoomCard from "../components/rooms/RoomCard.jsx";
import CustomDatePicker from "../components/ui/CustomDatePicker.jsx";
import GuestSelector from "../components/ui/GuestSelector.jsx";
import { rooms } from "../data/rooms.js";
import heroImg from "../assets/images/home-hero.jpg";
import aboutImg from "../assets/images/about-hotel.jpg";
import {
  ConciergeBell,
  BedDouble,
  Sparkles,
  MapPin,
  Phone,
  Mail,
  Clock,
  ArrowRight,
} from "lucide-react";

function Home() {
  const [checkIn, setCheckIn] = useState(null);
  const [checkOut, setCheckOut] = useState(null);
  const [guests, setGuests] = useState(2);

  const minCheckOut = new Date(checkIn || new Date());
  minCheckOut.setDate(minCheckOut.getDate() + 1);

  function handleCheckInChange(date) {
    setCheckIn(date);

    if (date && checkOut && checkOut <= date) {
      setCheckOut(null);
    }
  }

  return (
    <>
      {/* HERO SECTION */}

      <section className="hero">
        <img
          src={heroImg}
          alt="Grand Aurelia Hotel lobby with a crystal chandelier and warm golden lighting"
          className="hero__image"
        />

        <div className="hero__overlay" />

        <div className="hero__content">
          <p className="hero__eyebrow">Welcome to Grand Aurelia</p>

          <h1 className="hero__title">
            Where Every Stay Becomes Extraordinary
          </h1>

          <p className="hero__text">
            A sanctuary of comfort, elegance, and unforgettable moments, nestled
            in the heart of Makati City.
          </p>

          <div className="hero__actions">
            <a href="#rooms" className="btn btn-primary">
              Explore Our Rooms
            </a>

            <Link
              to="/reservation"
              className="btn btn-outline btn-outline--light"
            >
              Book Your Stay
            </Link>
          </div>
        </div>
      </section>

      {/* BOOKING PANEL */}

      <div className="booking-panel-wrap">
        <form
          className="booking-panel"
          onSubmit={(event) => event.preventDefault()}
        >
          <div className="booking-field">
            <label htmlFor="home-checkin">Check-in</label>

            <CustomDatePicker
              id="home-checkin"
              selected={checkIn}
              onChange={handleCheckInChange}
              placeholder="Select date"
            />
          </div>

          <div className="booking-field">
            <label htmlFor="home-checkout">Check-out</label>

            <CustomDatePicker
              id="home-checkout"
              selected={checkOut}
              onChange={setCheckOut}
              minDate={minCheckOut}
              placeholder="Select date"
            />
          </div>

          <div className="booking-field">
            <label htmlFor="home-guests">Guests</label>

            <GuestSelector
              id="home-guests"
              value={guests}
              onChange={setGuests}
              maxGuests={4}
            />
          </div>

          <Link
            to="/reservation"
            className="btn btn-primary booking-panel__submit"
            state={{ checkIn, checkOut, guests }}
          >
            Search Availability
          </Link>
        </form>
      </div>

      {/* ROOMS AND SUITES */}

      <section className="section" id="rooms">
        <div className="section__heading">
          <p className="eyebrow">Accommodations</p>

          <h2>Rooms &amp; Suites</h2>

          <p>
            Discover thoughtfully designed spaces where timeless elegance meets
            modern comfort.
          </p>
        </div>

        <div className="rooms-grid">
          {rooms.map((room, index) => (
            <RoomCard key={room.id} room={room} index={index} />
          ))}
        </div>
      </section>

      {/* ABOUT GRAND AURELIA */}

      <section className="section--about" id="about">
        <div className="about-content">
          <div className="about-content__media">
            <img
              src={aboutImg}
              alt="Grand Aurelia Hotel exterior with elegant architecture and warm golden lighting"
              className="about-content__image"
              loading="lazy"
            />
          </div>

          <div className="about-content__body">
            <p className="eyebrow">Our Story</p>

            <h2>About Grand Aurelia</h2>

            <p className="about-content__lead">
              True luxury lies in thoughtful detail.
            </p>

            <p className="about-content__text">
              Since 2020, Grand Aurelia Hotel has been dedicated to creating
              exceptional experiences in the heart of Makati City. Blending
              timeless elegance with modern comfort, we offer a sanctuary where
              every stay feels personal, refined, and unforgettable.
            </p>

            <p className="about-content__text">
              From our thoughtfully designed accommodations to our attentive
              hospitality, every detail reflects our commitment to warmth,
              sophistication, and understated grandeur.
            </p>

            <dl className="about-stats">
              <div className="about-stats__item">
                <dt>Established</dt>
                <dd>2020</dd>
              </div>

              <div className="about-stats__item">
                <dt>Accommodations</dt>
                <dd>Rooms &amp; Suites</dd>
              </div>

              <div className="about-stats__item">
                <dt>Guest Assistance</dt>
                <dd>24/7</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* WHY STAY WITH US */}

      <section className="section section--amenities">
        <div className="section__heading">
          <p className="eyebrow">The Aurelia Experience</p>

          <h2>Why Stay With Us</h2>

          <p>Discover the little details that make every stay exceptional.</p>
        </div>

        <div className="amenities-grid">
          <article className="amenity-card">
            <div className="amenity-card__icon">
              <ConciergeBell size={32} strokeWidth={1.5} aria-hidden="true" />
            </div>

            <h3>Exceptional Hospitality</h3>

            <p>Personalized service and genuine care throughout your stay.</p>
          </article>

          <article className="amenity-card">
            <div className="amenity-card__icon">
              <BedDouble size={32} strokeWidth={1.5} aria-hidden="true" />
            </div>

            <h3>Elegant Accommodations</h3>

            <p>
              Beautifully designed spaces for ultimate comfort and relaxation.
            </p>
          </article>

          <article className="amenity-card">
            <div className="amenity-card__icon">
              <Sparkles size={32} strokeWidth={1.5} aria-hidden="true" />
            </div>

            <h3>Premium Amenities</h3>

            <p>Thoughtful luxuries that elevate your everyday experience.</p>
          </article>
        </div>
      </section>

      {/* CONTACT SECTION */}

      <section className="section--contact" id="contact">
        <div className="contact-grid">
          <div className="contact-intro">
            <p className="eyebrow">Get in Touch</p>

            <h2>We&apos;d Love to Plan Your Stay</h2>

            <p>
              Whether you&apos;re planning a relaxing getaway or a special
              occasion, our dedicated guest services team is here to make your
              experience extraordinary.
            </p>

            <Link to="/reservation" className="btn btn-primary contact-cta">
              Book Your Stay
              <ArrowRight size={18} strokeWidth={1.5} />
            </Link>
          </div>

          <div className="contact-details">
            <div className="contact-details__item">
              <div className="contact-details__icon">
                <MapPin size={22} strokeWidth={1.5} />
              </div>

              <div className="contact-details__content">
                <h4>Address</h4>
                <p>88 Aurelia Boulevard, Makati City, Philippines</p>
              </div>
            </div>

            <div className="contact-details__item">
              <div className="contact-details__icon">
                <Phone size={22} strokeWidth={1.5} />
              </div>

              <div className="contact-details__content">
                <h4>Phone</h4>
                <a href="tel:+63288881234">+63 2 8888 1234</a>
              </div>
            </div>

            <div className="contact-details__item">
              <div className="contact-details__icon">
                <Mail size={22} strokeWidth={1.5} />
              </div>

              <div className="contact-details__content">
                <h4>Email</h4>
                <a href="mailto:reservations@grandaurelia.com">
                  reservations@grandaurelia.com
                </a>
              </div>
            </div>

            <div className="contact-details__item">
              <div className="contact-details__icon">
                <Clock size={22} strokeWidth={1.5} />
              </div>

              <div className="contact-details__content">
                <h4>Guest Assistance</h4>
                <p>Available 24 hours, every day</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default Home;
