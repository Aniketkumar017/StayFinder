const express = require("express");
const router = express.Router({ mergeParams: true });

const wrapAsync = require("../utils/wrapAsync.js");
const Review = require("../models/review.js");
const Listing = require("../models/listing.js");

const {
    isLoggedIn,
    validateReview
} = require("../middleware.js");

const reviewController = require("../controllers/reviews.js");

// ======================
// Create Review
// ======================

router.post(
    "/",
    isLoggedIn,
    validateReview,
    wrapAsync(reviewController.createReview)
);

// ======================
// Delete Review
// ======================

router.delete(
    "/:reviewId",
    isLoggedIn,
    wrapAsync(reviewController.deleteReview)
);

module.exports = router;