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