
const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config({
    path: require("path").resolve(__dirname, "../.env")
});


const Division = require("../models/Division");
const Subject = require("../models/Subject");
const Topic = require("../models/Topic");
const Lecture = require("../models/Lecture");
const User = require("../models/User");

// PASTE YOUR ACTUAL USER ID HERE
const USER_ID = "6b1e808d3b64d0c0b2008fc8";

const migrateExistingData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB connected");

        if (!mongoose.isValidObjectId(USER_ID)) {
            throw new Error("Invalid USER_ID");
        }

        const userExists = await User.exists({
            _id: USER_ID
        });

        if (!userExists) {
            throw new Error("User account not found");
        }

        const collections = [
            { name: "Divisions", Model: Division },
            { name: "Subjects", Model: Subject },
            { name: "Topics", Model: Topic },
            { name: "Lectures", Model: Lecture }
        ];

        console.log("\nStarting migration...\n");

        for (const collection of collections) {
            const beforeCount = await collection.Model.countDocuments({
                user: { $exists: false }
            });

            console.log(
                `${collection.name}: ${beforeCount} records need migration`
            );

            // Update only records without an assigned user
            const result = await collection.Model.updateMany(
                { user: { $exists: false } },
                { $set: { user: USER_ID } },
                { runValidators: true }
            );

            console.log(
                `${collection.name}: ${result.modifiedCount} records migrated`
            );
        }

        console.log("\nMigration completed successfully!");

        // Verify migration
        console.log("\nVerification:");

        for (const collection of collections) {
            const total = await collection.Model.countDocuments();
            const migrated = await collection.Model.countDocuments({
                user: USER_ID
            });
            const unassigned = await collection.Model.countDocuments({
                user: { $exists: false }
            });

            console.log(`${collection.name}:`);
            console.log(`Total: ${total}`);
            console.log(`Assigned to your account: ${migrated}`);
            console.log(`Still unassigned: ${unassigned}\n`);
        }

    } catch (error) {
        console.error("Migration failed:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
        console.log("MongoDB disconnected");
    }
};

migrateExistingData();
