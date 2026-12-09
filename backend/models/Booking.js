import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  group: { type: mongoose.Schema.Types.ObjectId, ref: "Group" },
  movie: { type: mongoose.Schema.Types.ObjectId, ref: "Movie", required: true },
  seats: [{ type: String, required: true }],
  totalAmount: { type: Number, required: true },
  members: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    share: { type: Number, required: true }
  }],
  status: { type: String, enum: ["confirmed"], default: "confirmed" }
}, { timestamps: true });

export default mongoose.model("Booking", bookingSchema);
