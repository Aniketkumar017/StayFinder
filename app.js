
require("dotenv").config();

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");

const session = require("express-session");
const flash = require("connect-flash");

const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

// ================= ROUTES =================

const bookingRoutes = require("./routes/booking.js");
const listingRoutes = require("./routes/listing.js");
const reviewRoutes = require("./routes/review.js");
const userRoutes = require("./routes/user.js");
const hostRoutes = require("./routes/host.js");

// ================= DATABASE =================

const MONGO_URL = process.env.MONGO_URL;

async function connectDB() {
    if (!MONGO_URL) {
        throw new Error("MONGO_URL is missing in .env file");
    }

    await mongoose.connect(MONGO_URL, {
        serverSelectionTimeoutMS: 10000
    });

    console.log("Connected to MongoDB successfully!");
    console.log("Database:", mongoose.connection.name);
}

// ================= APP CONFIG =================

app.set("view engine", "ejs");

app.set(
    "views",
    path.join(__dirname, "views")
);

app.engine("ejs", ejsMate);

// ================= MIDDLEWARE =================

app.use(
    express.urlencoded({
        extended: true
    })
);

app.use(methodOverride("_method"));

app.use(
    express.static(
        path.join(__dirname, "public")
    )
);

// ================= SESSION =================

const sessionConfig = {
    secret: process.env.SECRET || "stayfinder-secret-key",

    resave: false,

    saveUninitialized: false,

    cookie: {
        expires: new Date(
            Date.now() + 7 * 24 * 60 * 60 * 1000
        ),

        maxAge: 7 * 24 * 60 * 60 * 1000,

        httpOnly: true
    }
};

app.use(session(sessionConfig));

app.use(flash());

// ================= PASSPORT =================

app.use(passport.initialize());

app.use(passport.session());

passport.use(
    new LocalStrategy(
        User.authenticate()
    )
);

passport.serializeUser(
    User.serializeUser()
);

passport.deserializeUser(
    User.deserializeUser()
);

// ================= GLOBAL LOCALS =================

app.use((req, res, next) => {

    res.locals.success = req.flash("success");

    res.locals.error = req.flash("error");

    res.locals.currentUser = req.user;

    next();

});

// ================= HOME =================

app.get("/", (req, res) => {

    res.redirect("/listings");

});

// ================= ROUTES =================

// Listings
app.use("/listings", listingRoutes);

// Reviews
app.use("/listings/:id/reviews", reviewRoutes);

// Booking + Payment
app.use("/", bookingRoutes);

// Signup + Login + Logout
app.use("/", userRoutes);

// Host Dashboard
app.use("/", hostRoutes);

// ================= 404 ERROR =================

app.all("*", (req, res, next) => {

    next(
        new ExpressError(
            404,
            "Page Not Found"
        )
    );

});

// ================= ERROR HANDLER =================

app.use((err, req, res, next) => {

    let {
        statusCode = 500,
        message = "Something went wrong!"
    } = err;

    res.status(statusCode).render(
        "error.ejs",
        {
            message
        }
    );

});

// ================= SERVER START =================

const PORT = process.env.PORT || 8080;

async function startServer() {

    try {

        // Connect MongoDB first
        await connectDB();

        // Start Express only after DB connection
        app.listen(PORT, () => {

            console.log(
                `Server is listening on port ${PORT}`
            );

        });

    } catch (err) {

        console.error(
            "Application Startup Failed:",
            err
        );

        process.exit(1);

    }

}

startServer();
