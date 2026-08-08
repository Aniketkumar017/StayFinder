const express = require("express");

const router = express.Router();

const wrapAsync =
    require("../utils/wrapAsync");

const {
    isLoggedIn
} = require("../middleware");

const bookingController =
    require("../controllers/booking");

const hostController =
    require("../controllers/host");


// ======================================================
// CREATE BOOKING
// ======================================================

router.post(
    "/listings/:id/book",
    isLoggedIn,
    wrapAsync(bookingController.create)
);


// ======================================================
// PAYMENT
// ======================================================

router.post(
    "/bookings/:id/pay",
    isLoggedIn,
    wrapAsync(bookingController.pay)
);


// ======================================================
// MY BOOKINGS
// ======================================================

router.get(
    "/bookings",
    isLoggedIn,
    wrapAsync(bookingController.index)
);


// ======================================================
// CANCEL MY BOOKING
// ======================================================

router.delete(
    "/bookings/:id",
    isLoggedIn,
    wrapAsync(bookingController.delete)
);


// ======================================================
// HOST DASHBOARD
// ======================================================

router.get(
    "/host/dashboard",
    isLoggedIn,
    wrapAsync(hostController.dashboard)
);


// ======================================================
// HOST CONFIRM BOOKING
// ======================================================

router.patch(
    "/host/bookings/:id/confirm",
    isLoggedIn,
    wrapAsync(hostController.confirmBooking)
);


// ======================================================
// HOST CANCEL BOOKING
// ======================================================

router.patch(
    "/host/bookings/:id/cancel",
    isLoggedIn,
    wrapAsync(hostController.cancelBooking)
);


module.exports = router;