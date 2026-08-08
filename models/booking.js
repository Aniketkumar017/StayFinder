const mongoose = require("mongoose");

const Schema = mongoose.Schema;


// ======================================================
// BOOKING SCHEMA
// ======================================================

const bookingSchema = new Schema(
    {

        // ================= LISTING =================

        listing: {
            type: Schema.Types.ObjectId,
            ref: "Listing",
            required: true,
        },


        // ================= USER =================

        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },


        // ================= DATES =================

        checkIn: {
            type: Date,
            required: true,
        },

        checkOut: {
            type: Date,
            required: true,
        },


        // ================= GUESTS =================

        guests: {
            type: Number,
            required: true,
            min: 1,
        },


        // ================= PRICE =================

        totalPrice: {
            type: Number,
            required: true,
            min: 0,
        },


        // ================= PAYMENT =================

        paymentStatus: {
            type: String,
            enum: [
                "Pending",
                "Paid",
                "Failed"
            ],
            default: "Pending",
        },

        paymentMethod: {
            type: String,
            enum: [
                "UPI",
                "Credit Card",
                "Debit Card",
                null
            ],
            default: null,
        },


        // ================= BOOKING STATUS =================

        bookingStatus: {
            type: String,
            enum: [
                "Pending",
                "Confirmed",
                "Cancelled"
            ],
            default: "Pending",
        },

    },

    {
        timestamps: true,
    }
);


module.exports =
    mongoose.model("Booking", bookingSchema);