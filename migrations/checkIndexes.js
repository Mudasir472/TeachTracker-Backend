
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({
    path: path.resolve(__dirname, "../.env")
});

const Division = require("../models/Division");
const Subject = require("../models/Subject");
const Topic = require("../models/Topic");
const Lecture = require("../models/Lecture");

const checkIndexes = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB connected\n");

        const collections = [
            { name: "Divisions", Model: Division },
            { name: "Subjects", Model: Subject },
            { name: "Topics", Model: Topic },
            { name: "Lectures", Model: Lecture }
        ];

        for (const collection of collections) {
            console.log(`\n========== ${collection.name} ==========`);

            const indexes = await collection.Model.collection.indexes();

            indexes.forEach((index) => {
                console.log({
                    name: index.name,
                    key: index.key,
                    unique: index.unique || false,
                    sparse: index.sparse || false
                });
            });
        }

    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        await mongoose.disconnect();
        console.log("\nMongoDB disconnected");
    }
};

checkIndexes();
