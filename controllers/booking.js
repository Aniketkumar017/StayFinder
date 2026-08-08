const Booking = require("../models/booking");
const Listing = require("../models/listing");

// ======================================================
// CREATE BOOKING
// ======================================================

module.exports.create = async (req, res) => {

    const { id } = req.params;

    const {
        checkIn,
        checkOut,
        guests
    } = req.body.booking;


    // Find listing

    const listing = await Listing.findById(id);

    if (!listing) {

        req.flash(
            "error",
            "Listing not found!"
        );

        return res.redirect("/listings");
    }


    // Convert dates

    const startDate = new Date(checkIn);
    const endDate = new Date(checkOut);


    // Validate dates

    if (
        isNaN(startDate.getTime()) ||
        isNaN(endDate.getTime())
    ) {

        req.flash(
            "error",
            "Please select valid dates!"
        );

        return res.redirect(`/listings/${id}`);
    }


    // Check-out must be after check-in

    if (endDate <= startDate) {

        req.flash(
            "error",
            "Check-out date must be after check-in date!"
        );

        return res.redirect(`/listings/${id}`);
    }


    // Validate guests

    const guestCount = Number(guests);

    if (!guestCount || guestCount < 1) {

        req.flash(
            "error",
            "Please enter valid number of guests!"
        );

        return res.redirect(`/listings/${id}`);
    }


    // Calculate nights

    const timeDifference =
        endDate.getTime() - startDate.getTime();

    const nights =
        Math.ceil(
            timeDifference /
            (1000 * 60 * 60 * 24)
        );


    // Calculate total price

    const totalPrice =
        nights * listing.price;


    // ==================================================
    // PAYMENT FEATURE CURRENTLY UNAVAILABLE
    // ==================================================

    return res.render(
        "booking/payment.ejs",
        {
            listing,
            checkIn: startDate,
            checkOut: endDate,
            guests: guestCount,
            nights,
            totalPrice
        }
    );
};


// ======================================================
// PAYMENT
// ======================================================

module.exports.pay = async (req, res) => {

    req.flash(
        "error",
        "Online payment and booking confirmation are currently under development."
    );

    return res.redirect("/listings");
};


// ======================================================
// MY BOOKINGS
// ======================================================

module.exports.index = async (req, res) => {

    const bookings =
        await Booking.find({

            user: req.user._id

        })
        .populate("listing")
        .sort({
            createdAt: -1
        });


    res.render(
        "booking/index.ejs",
        {
            bookings
        }
    );
};


// ======================================================
// CANCEL BOOKING
// ======================================================

module.exports.delete = async (req, res) => {

    const { id } = req.params;


    const booking =
        await Booking.findOneAndDelete({

            _id: id,

            user: req.user._id

        });


    if (!booking) {

        req.flash(
            "error",
            "Booking not found!"
        );

        return res.redirect("/bookings");
    }


    req.flash(
        "success",
        "Booking cancelled successfully!"
    );


    res.redirect("/bookings");
};


// ======================================================
// HOST DASHBOARD
// ======================================================

module.exports.hostDashboard = async (req, res) => {

    // Find listings owned by logged-in host

    const listings =
        await Listing.find({

            owner: req.user._id

        });


    // Get listing IDs

    const listingIds =
        listings.map(
            listing => listing._id
        );


    // Find bookings for host's listings

    const bookings =
        await Booking.find({

            listing: {
                $in: listingIds
            }

        })
        .populate("listing")
        .populate("user")
        .sort({
            createdAt: -1
        });


    // Render host dashboard

    res.render(
        "host/dashboard.ejs",
        {
            listings,
            bookings
        }
    );
};