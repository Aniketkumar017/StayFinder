const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const passportLocalMongoose =
    require("passport-local-mongoose").default ||
    require("passport-local-mongoose");


const userSchema = new Schema({

    // ================= EMAIL =================

    email: {
        type: String,
        required: true,
    },


    // ================= ROLE =================

    role: {
        type: String,

        enum: [
            "user",
            "admin"
        ],

        default: "user",
    },


    // ================= WISHLIST =================

    wishlist: [
        {
            type: Schema.Types.ObjectId,
            ref: "Listing",
        },
    ],

});


userSchema.plugin(passportLocalMongoose);


module.exports =
    mongoose.model("User", userSchema);