import deluxeImg from "../assets/images/room-deluxe.jpg";
import premierImg from "../assets/images/room-premier.jpg";
import executiveImg from "../assets/images/room-executive.jpg";

export const rooms = [
  {
    id: "deluxe",
    name: "Deluxe Room",
    description:
      "Cozy and refined accommodation with tasteful details throughout.",
    price: 5500,
    capacity: 2,
    image: deluxeImg,
  },
  {
    id: "premier",
    name: "Premier Room",
    description:
      "Spacious accommodation with elevated comfort and lounge seating.",
    price: 8500,
    capacity: 3,
    image: premierImg,
  },
  {
    id: "executive",
    name: "Executive Suite",
    description:
      "A luxurious suite featuring an elegant lounge area for effortless living.",
    price: 12500,
    capacity: 4,
    image: executiveImg,
  },
];

export function formatPHP(amount) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(amount);
}
