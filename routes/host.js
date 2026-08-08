const express = require("express");
const router = express.Router();

const wrapAsync = require("../utils/wrapAsync");
const { isLoggedIn } = require("../middleware");

const hostController = require("../controllers/host");


// ================= HOST DASHBOARD =================

router.get(
    "/host/dashboard",
    isLoggedIn,
    wrapAsync(hostController.dashboard)
);


module.exports = router;