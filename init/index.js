require("dotenv").config();

const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

const MONGO_URL = process.env.MONGO_URL;

main()
    .then(async () => {
        console.log("Connected to DB");
        await initDB();
    })
    .catch((err) => {
        console.log(err);
    });

async function main() {
    await mongoose.connect(MONGO_URL);
}

const initDB = async () => {
    await Listing.deleteMany({});

    initData.data = initData.data.map((obj) => ({
        ...obj,
        owner: new mongoose.Types.ObjectId("6a7856ca88711b7d8cc79d3b"),
    }));

    await Listing.insertMany(initData.data);

    console.log("Data was initialized");

    await mongoose.connection.close();
};