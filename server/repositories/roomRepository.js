const rooms = require("../data/rooms");

// Retrieve all active room types
const findAllRooms = async () => {
  return rooms.filter((room) => room.isActive);
};

// Retrieve a specific active room type by ID
const findRoomById = async (id) => {
  return rooms.find((room) => room.id === id && room.isActive) || null;
};

module.exports = {
  findAllRooms,
  findRoomById,
};
