const dns = require("dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();

const app = express();

app.use(express.json());

const cors = require("cors");

app.use(cors({
    origin: ["http://localhost:5173", "https://teach-tracker-theta.vercel.app"],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
}));

app.options(/.*/, cors());

// Import Routes
const divisionRoutes = require("./routes/divisionRoutes");
const topicRoutes = require("./routes/topicRoutes");
const lectureRoutes = require("./routes/lectureRoutes");
const subjectRoutes = require("./routes/subjectRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const authRoutes = require("./routes/authRoutes");


const { protect } = require("./middlewares/authMiddleware");

// Register Routes
app.use("/api/divisions", protect, divisionRoutes);
app.use("/api/topics", protect, topicRoutes);
app.use("/api/lectures", protect, lectureRoutes);
app.use("/api/subjects", protect, subjectRoutes);
app.use("/api/dashboard", protect, dashboardRoutes);
app.use("/api/auth", authRoutes);


app.get("/", (req, res) => {
    res.send("Welcome to TeachTrack API!");
});

const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
