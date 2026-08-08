const Listing = require("../models/listing");
const Booking = require("../models/booking");


// ======================================================
// HOST DASHBOARD
// ======================================================

module.exports.dashboard = async (req, res) => {

    // ================= GET HOST LISTINGS =================

    const listings = await Listing.find({
        owner: req.user._id
    });


    // ================= GET LISTING IDS =================

    const listingIds = listings.map(
        listing => listing._id
    );


    // ================= GET BOOKINGS =================

    const bookings = await Booking.find({
        listing: {
            $in: listingIds
        }
    })
        .populate("listing")
        .populate("user")
        .sort({
            createdAt: -1
        });


    // ================= STATISTICS =================

    const totalListings =
        listings.length;


    const totalBookings =
        bookings.length;


    const totalGuests =
        bookings.reduce(
            (sum, booking) => {

                return sum + booking.guests;

            },
            0
        );


    const totalRevenue =
        bookings
            .filter(
                booking =>
                    booking.paymentStatus === "Paid" &&
                    booking.bookingStatus !== "Cancelled"
            )
            .reduce(
                (sum, booking) => {

                    return sum + booking.totalPrice;

                },
                0
            );


    // ================= RENDER =================

    res.render(
    "host/dashboard.ejs",
    {
        listings,
        bookings,
        totalListings,
        totalBookings,
        totalGuests,
        totalRevenue
    }
);

};


// ======================================================
// CONFIRM BOOKING
// ======================================================

module.exports.confirmBooking = async (req, res) => {

    const { id } = req.params;


    // Find booking
    const booking =
        await Booking.findById(id)
            .populate("listing");


    if (!booking) {

        req.flash(
            "error",
            "Booking not found!"
        );

        return res.redirect(
            "/host/dashboard"
        );

    }


    // Security check:
    // Only listing owner can confirm booking

    if (
        !booking.listing ||
        !booking.listing.owner.equals(req.user._id)
    ) {

        req.flash(
            "error",
            "You are not authorized to manage this booking!"
        );

        return res.redirect(
            "/host/dashboard"
        );

    }


    // Cannot confirm cancelled booking

    if (
        booking.bookingStatus === "Cancelled"
    ) {

        req.flash(
            "error",
            "Cancelled booking cannot be confirmed!"
        );

        return res.redirect(
            "/host/dashboard"
        );

    }


    booking.bookingStatus =
        "Confirmed";


    await booking.save();


    req.flash(
        "success",
        "Booking confirmed successfully!"
    );


    res.redirect(
        "/host/dashboard"
    );

};


// ======================================================
// CANCEL BOOKING
// ======================================================

module.exports.cancelBooking = async (req, res) => {

    const { id } = req.params;


    // Find booking

    const booking =
        await Booking.findById(id)
            .populate("listing");


    if (!booking) {

        req.flash(
            "error",
            "Booking not found!"
        );

        return res.redirect(
            "/host/dashboard"
        );

    }


    // Security check:
    // Only listing owner can cancel booking

    if (
        !booking.listing ||
        !booking.listing.owner.equals(req.user._id)
    ) {

        req.flash(
            "error",
            "You are not authorized to manage this booking!"
        );

        return res.redirect(
            "/host/dashboard"
        );

    }


    booking.bookingStatus =
        "Cancelled";


    await booking.save();


    req.flash(
        "success",
        "Booking cancelled successfully!"
    );


    res.redirect(
        "/host/dashboard"
    );

};