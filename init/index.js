require("dotenv").config({ path: "../.env" });

const mongoose = require("mongoose");
const Listing = require("../models/listing");
const { data } = require("./data");

const dbUrl = process.env.ATLASDB_URL;

async function main() {
    try {
        await mongoose.connect(dbUrl);
        console.log("Connected to Atlas");

        await initDB();

        console.log("Finished successfully");

        mongoose.connection.close();
    } catch (err) {
        console.log("ERROR:", err);
    }
}

const initDB = async () => {
    console.log("Deleting old data...");
    await Listing.deleteMany({});

    console.log("Preparing data...");

    const updatedData = data.map((obj) => ({
        ...obj,
        owner: new mongoose.Types.ObjectId(
            "6a314f83831e7a7734437ddf"
        ),
        geometry: {
            type: "Point",
            coordinates: [-106.8175, 39.1911]
        }
    }));

    console.log("Inserting data...");
    await Listing.insertMany(updatedData);

    console.log("Data inserted");
};

main();