import express from "express";
import Booking from "../models/Booking.js";
import Group from "../models/Group.js";
import Movie from "../models/Movie.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();
router.use(protect);

router.post("/", async (req, res, next) => {
  try {
    const { movieId, groupId, seats } = req.body;
    if (!movieId || !Array.isArray(seats) || seats.length < 1 || seats.length > 10)
      return res.status(400).json({ message: "Choose between 1 and 10 seats." });
    const cleanSeats = [...new Set(seats.map(s => String(s).trim().toUpperCase()))];
    if (cleanSeats.length !== seats.length || cleanSeats.some(s => !/^[A-F](0[1-9]|1[0-2])$/.test(s)))
      return res.status(400).json({ message: "Invalid or duplicate seat selection." });

    const movie = await Movie.findById(movieId);
    if (!movie) return res.status(404).json({ message: "Movie not found." });

    let members = [req.user._id];
    let group = null;
    if (groupId) {
      group = await Group.findById(groupId);
      if (!group || !group.members.some(id => id.toString() === req.user._id.toString()))
        return res.status(403).json({ message: "You must be a group member to book for this group." });
      members = group.members;
    }

    // Educational demo seat check: prevents booking a seat already saved for this movie.
    const existing = await Booking.findOne({ movie: movieId, seats: { $in: cleanSeats } });
    if (existing) return res.status(409).json({ message: "One or more selected seats are already booked. Please choose again." });

    const totalAmount = movie.ticketPrice * cleanSeats.length;
    const baseShare = Math.floor((totalAmount / members.length) * 100) / 100;
    const shares = members.map((user, i) => ({
      user, share: i === members.length - 1
        ? Math.round((totalAmount - baseShare * (members.length - 1)) * 100) / 100
        : baseShare
    }));
    const booking = await Booking.create({
      user: req.user._id, group: group?._id, movie: movieId,
      seats: cleanSeats, totalAmount, members: shares
    });
    const populated = await Booking.findById(booking._id)
      .populate("movie", "title poster ticketPrice")
      .populate("members.user", "name email")
      .populate("user", "name");
    res.status(201).json({ booking: populated });
  } catch (err) { next(err); }
});

router.get("/", async (req, res, next) => {
  try {
    const bookings = await Booking.find({
      $or: [{ user: req.user._id }, { "members.user": req.user._id }]
    }).populate("movie", "title poster ticketPrice")
      .populate("members.user", "name email")
      .populate("group", "name inviteCode")
      .sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (err) { next(err); }
});

export default router;
