
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({
    path: path.resolve(__dirname, "../.env")
});

const updateIndexes = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB connected");

        const db = mongoose.connection.db;

        // 1. Create Division compound index
        await db.collection("divisions").createIndex(
            { user: 1, name: 1 },
            { unique: true, name: "user_1_name_1" }
        );

        console.log("Division compound index created");

        // 2. Create Subject compound indexes
        await db.collection("subjects").createIndex(
            { user: 1, name: 1 },
            { unique: true, name: "user_1_name_1" }
        );

        await db.collection("subjects").createIndex(
            { user: 1, code: 1 },
            {
                unique: true,
                name: "user_1_code_1",
                partialFilterExpression: {
                    code: { $type: "string" }
                }
            }
        );

        console.log("Subject compound indexes created");

        // 3. Remove old global indexes
        await db.collection("divisions").dropIndex("name_1");
        console.log("Old Division index removed");

        await db.collection("subjects").dropIndex("name_1");
        await db.collection("subjects").dropIndex("code_1");

        console.log("Old Subject indexes removed");

        console.log("\nIndex migration completed!");

    } catch (error) {
        console.error("Index migration failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
        console.log("MongoDB disconnected");
    }
};

updateIndexes();
