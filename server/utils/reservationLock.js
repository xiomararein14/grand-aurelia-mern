let reservationQueue = Promise.resolve();

// Execute reservation operations one at a time
const withReservationLock = async (operation) => {
  const previousOperation = reservationQueue;

  let releaseLock;

  reservationQueue = new Promise((resolve) => {
    releaseLock = resolve;
  });

  await previousOperation;

  try {
    return await operation();
  } finally {
    releaseLock();
  }
};

module.exports = {
  withReservationLock,
};
