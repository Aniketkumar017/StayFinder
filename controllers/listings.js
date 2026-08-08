const Listing = require("../models/listing");

// ======================================================
// INDEX (Search + Filter + Sort + Pagination)
// ======================================================

module.exports.index = async (req, res) => {

    const page = parseInt(req.query.page) || 1;
    const limit = 9;

    const {
        q = "",
        category = "",
        sort = "",
    } = req.query;

    let filter = {};

    // Search
    if (q.trim() !== "") {
        filter.$or = [
            {
                title: {
                    $regex: q,
                    $options: "i",
                },
            },
            {
                location: {
                    $regex: q,
                    $options: "i",
                },
            },
            {
                country: {
                    $regex: q,
                    $options: "i",
                },
            },
        ];
    }

    // Category
    if (category && category !== "All") {
        filter.category = category;
    }

    let query = Listing.find(filter).populate("reviews");

    // Sorting
    switch (sort) {

        case "low":
            query = query.sort({ price: 1 });
            break;

        case "high":
            query = query.sort({ price: -1 });
            break;

        case "new":
            query = query.sort({ createdAt: -1 });
            break;

        default:
            query = query.sort({ createdAt: -1 });
    }

    const totalListings = await Listing.countDocuments(filter);

    const totalPages = Math.max(
        1,
        Math.ceil(totalListings / limit)
    );

    const allListings = await query
        .skip((page - 1) * limit)
        .limit(limit);

    res.render("listings/index.ejs", {

        allListings,

        currentPage: page,

        totalPages,

        q,

        category,

        sort,

    });

};

// ======================================================
// NEW
// ======================================================

module.exports.new = (req, res) => {

    res.render("listings/new.ejs");

};

// ======================================================
// SHOW
// ======================================================

module.exports.show = async (req, res) => {

    const { id } = req.params;

    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: {
                path: "author",
            },
        })
        .populate("owner");

    if (!listing) {

        req.flash(
            "error",
            "Listing not found!"
        );

        return res.redirect("/listings");

    }

    res.render(
        "listings/show.ejs",
        {
            listing,
        }
    );

};

// ======================================================
// CREATE
// ======================================================
module.exports.create = async (req, res) => {

    const newListing = new Listing(req.body.listing);

    newListing.owner = req.user._id;

    if (req.file) {

        newListing.image = {
            url: req.file.path,
            filename: req.file.filename,
        };

    }

    await newListing.save();

    req.flash("success", "Successfully Created a New Listing!");

    res.redirect("/listings");

};

// ======================================================
// EDIT
// ======================================================

module.exports.edit = async (req, res) => {

    const { id } = req.params;

    const listing = await Listing.findById(id);

    if (!listing) {

        req.flash(
            "error",
            "Listing not found!"
        );

        return res.redirect("/listings");

    }

    res.render(
        "listings/edit.ejs",
        {
            listing,
        }
    );

};

// ======================================================
// UPDATE
// ======================================================

module.exports.update = async (req, res) => {

    const { id } = req.params;

    let listing = await Listing.findByIdAndUpdate(
        id,
        { ...req.body.listing },
        { new: true }
    );

    if (req.file) {

        listing.image = {
            url: req.file.path,
            filename: req.file.filename,
        };

        await listing.save();

    }

    req.flash(
        "success",
        "Listing updated successfully!"
    );

    res.redirect(`/listings/${id}`);

};

// ======================================================
// DELETE
// ======================================================

module.exports.delete = async (req, res) => {

    const { id } = req.params;

    await Listing.findByIdAndDelete(id);

    req.flash(
        "success",
        "Listing deleted successfully!"
    );

    res.redirect("/listings");

};

// ======================================================
// Search
// ======================================================
module.exports.search = async (req, res) => {
    const { q = "" } = req.query;

    let filter = {};

    if (q.trim() !== "") {
        filter.$or = [
            { title: { $regex: q, $options: "i" } },
            { location: { $regex: q, $options: "i" } },
            { country: { $regex: q, $options: "i" } },
        ];
    }

    const allListings = await Listing.find(filter).populate("reviews");

    res.render("listings/index.ejs", {
        allListings,
        currentPage: 1,
        totalPages: 1,
        q,
        category: "",
        sort: "",
    });
};