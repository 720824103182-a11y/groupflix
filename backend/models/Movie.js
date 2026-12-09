import mongoose from "mongoose";

const movieSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  genre: { type: String, required: true },
  language: { type: String, default: "Tamil" },
  duration: { type: String, default: "2h 15m" },
  description: { type: String, default: "" },
  poster: { type: String, default: "" },
  rating: { type: Number, min: 0, max: 10, default: 8 },
  ticketPrice: { type: Number, min: 1, default: 150 },
  showTime: { type: String, default: "6:30 PM" }
}, { timestamps: true });

export default mongoose.model("Movie", movieSchema);
