import "dotenv/config";
import express from "express";
import http from "http";
import cors from "cors";
import { Server } from "socket.io";
import connectDB from "./config/db.js";
import Movie from "./models/Movie.js";
import authRoutes from "./routes/auth.js";
import movieRoutes from "./routes/movies.js";
import groupRoutes from "./routes/groups.js";
import bookingRoutes from "./routes/bookings.js";

const app = express();
const server = http.createServer(app);
const allowedOrigin = process.env.CLIENT_URL || "http://localhost:5173";
const io = new Server(server, { cors: { origin: allowedOrigin, methods: ["GET", "POST"] } });

app.use(cors({ origin: allowedOrigin }));
app.use(express.json());
app.use((req, res, next) => { req.io = io; next(); });

io.on("connection", socket => {
  socket.on("joinGroup", groupId => {
    if (typeof groupId === "string") socket.join(groupId);
  });
});

app.get("/", (req, res) => res.send("GroupFlix API is running"));
app.use("/api/auth", authRoutes);
app.use("/api/movies", movieRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/bookings", bookingRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  if (err.name === "ValidationError") return res.status(400).json({ message: err.message });
  if (err.code === 11000) return res.status(409).json({ message: "This record already exists." });
  res.status(500).json({ message: "Server error. Please try again." });
});

const seedMovies = async () => {
  if (await Movie.countDocuments() > 0) return;
  await Movie.insertMany([
    { title: "Midnight Mission", genre: "Action", language: "Tamil", duration: "2h 20m", description: "A team races against time to complete a secret mission.", poster: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=600", rating: 8.4, ticketPrice: 180 },
    { title: "Love in the City", genre: "Romance", language: "Tamil", duration: "2h 05m", description: "Two strangers meet and discover an unexpected connection.", poster: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=600", rating: 7.9, ticketPrice: 150 },
    { title: "The Last Galaxy", genre: "Sci-Fi", language: "English", duration: "2h 30m", description: "An adventure across a distant galaxy.", poster: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=600", rating: 8.7, ticketPrice: 200 },
    { title: "Weekend Laughs", genre: "Comedy", language: "Tamil", duration: "1h 55m", description: "A group of friends turn an ordinary weekend into chaos.", poster: "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=600", rating: 8.1, ticketPrice: 140 }
  ]);
  console.log("Sample movies inserted");
};

const start = async () => {
  try {
    await connectDB();
    await seedMovies();
    const port = process.env.PORT || 5000;
    server.listen(port, () => console.log(`GroupFlix API running on ${port}`));
  } catch (error) {
    console.error("Startup failed:", error.message);
    process.exit(1);
  }
};
start();
