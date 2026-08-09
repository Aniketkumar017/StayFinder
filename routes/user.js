const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware.js");
const userController = require("../controllers/users.js");

router
  .route("/signup")
  .get(userController.renderSignup)
  .post(wrapAsync(userController.signup));

router
  .route("/login")
  .get(userController.renderLogin)
  .post(
    saveRedirectUrl,
    passport.authenticate("local", { failureFlash: true, failureRedirect: "/login" }),
    userController.login
  );

router.get("/forgot-password", userController.renderForgotPassword);

router.post("/forgot-password", userController.resetPassword);

router.get("/logout", userController.logout);

module.exports = router;