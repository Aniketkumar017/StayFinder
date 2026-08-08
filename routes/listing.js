const express = require("express");
const router = express.Router();

const multer = require("multer");
const { storage } = require("../cloudconfig.js");
const upload = multer({ storage });

const wrapAsync = require("../utils/wrapAsync");
const {
  isLoggedIn,
  isOwner,
  validateListing,
} = require("../middleware");

const listingController = require("../controllers/listings");

// ===================================================
// SEARCH ROUTE
// ===================================================

router.get("/search", wrapAsync(listingController.search));

// ===================================================
// INDEX ROUTE
// CREATE ROUTE
// ===================================================

router
  .route("/")
  .get(wrapAsync(listingController.index))
  .post(
    isLoggedIn,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingController.create)
  );
// ===================================================
// NEW ROUTE
// ===================================================

router.get(
  "/new",
  isLoggedIn,
  listingController.new
);

// ===================================================
// SHOW
// UPDATE
// DELETE
// ===================================================

router
  .route("/:id")
  .get(wrapAsync(listingController.show))
  .put(
    isLoggedIn,
    isOwner,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingController.update)
  )
  .delete(
    isLoggedIn,
    isOwner,
    wrapAsync(listingController.delete)
  );

// ===================================================
// EDIT ROUTE
// ===================================================

router.get(
  "/:id/edit",
  isLoggedIn,
  isOwner,
  wrapAsync(listingController.edit)
);

module.exports = router;