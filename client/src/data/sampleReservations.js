// Sample reservation for frontend demonstration only.
// This will be replaced by actual MongoDB data later.

const today = new Date();

const checkIn = new Date(today);
checkIn.setDate(checkIn.getDate() + 14);
checkIn.setHours(0, 0, 0, 0);

const checkOut = new Date(checkIn);
checkOut.setDate(checkOut.getDate() + 3);

export const sampleReservations = [
  {
    id: "sample-1",
    isSample: true,
    bookingReference: "GA-DEMO-0001",
    roomId: "premier",
    roomName: "Premier Room",
    pricePerNight: 8500,
    checkIn,
    checkOut,
    nights: 3,
    guests: 3,
    totalAmount: 25500,

    guestInfo: {
      fullName: "Maria Santos",
      email: "maria@example.com",
      phone: "09171234567",
      specialRequests: "Extra pillows",
    },

    termsAccepted: true,
    status: "upcoming",
  },
];
