const User = require("../models/user.js");

module.exports.renderSignup = (req, res) => {
    res.render("users/signup.ejs");
};

module.exports.renderLogin = (req, res) => {
    res.render("users/login.ejs");
};

module.exports.signup = async (req, res) => {
    try{
      let { username,email,password } = req.body;
      let user = new User({ username, email });
      let registeredUser = await User.register(user, password);
      req.login(registeredUser, (err) => {
        if (err) return next(err);
        req.flash("success", "Welcome to the site!");
        res.redirect("/listings");
      });
    }catch(e){
      req.flash("error", e.message);
      res.redirect("/signup");
    }
};

module.exports.login = (req, res) => {
    req.flash("success", "Welcome back!");
    let redirectUrl = req.session.redirectUrl || "/listings";
    res.redirect(redirectUrl);
};

module.exports.logout = (req, res, next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }
        req.flash("success", "Goodbye!");
        res.redirect("/listings");
    });
};


module.exports.renderForgotPassword = (req, res) => {
    res.render("users/forgotPassword.ejs");
};


module.exports.resetPassword = async (req, res) => {

    const { username, newPassword, confirmPassword } = req.body;

    if (!username || !newPassword || !confirmPassword) {

        req.flash("error", "All fields are required!");

        return res.redirect("/forgot-password");
    }

    if (newPassword !== confirmPassword) {

        req.flash("error", "Passwords do not match!");

        return res.redirect("/forgot-password");
    }

    const user = await User.findOne({
        username: username
    });

    if (!user) {

        req.flash("error", "User not found!");

        return res.redirect("/forgot-password");
    }

    await user.setPassword(newPassword);

    await user.save();

    req.flash(
        "success",
        "Password reset successfully! Please login."
    );

    res.redirect("/login");
};