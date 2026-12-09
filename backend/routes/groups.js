import express from "express";
import crypto from "crypto";
import Group from "../models/Group.js";
import Movie from "../models/Movie.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();
const code = () => crypto.randomBytes(3).toString("hex").toUpperCase();
const isMember = (group, userId) => group.members.some(id => id.toString() === userId.toString());

router.use(protect);

router.post("/", async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name?.trim()) return res.status(400).json({ message: "Group name is required." });
    let inviteCode = code();
    while (await Group.exists({ inviteCode })) inviteCode = code();
    const group = await Group.create({
      name: name.trim(), inviteCode, creator: req.user._id, members: [req.user._id]
    });
    res.status(201).json({ group });
  } catch (err) { next(err); }
});

router.post("/join", async (req, res, next) => {
  try {
    const group = await Group.findOne({ inviteCode: req.body.inviteCode?.trim().toUpperCase() });
    if (!group) return res.status(404).json({ message: "Invalid group code." });
    if (!isMember(group, req.user._id)) {
      group.members.push(req.user._id);
      await group.save();
    }
    res.json({ group });
  } catch (err) { next(err); }
});

router.get("/", async (req, res, next) => {
  try {
    const groups = await Group.find({ members: req.user._id })
      .populate("members", "name email").populate("movieVotes.movie", "title poster")
      .sort({ createdAt: -1 });
    res.json({ groups });
  } catch (err) { next(err); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate("members", "name email")
      .populate("movieVotes.movie", "title poster genre");
    if (!group) return res.status(404).json({ message: "Group not found." });
    if (!isMember(group, req.user._id)) return res.status(403).json({ message: "Join this group first." });
    const movies = await Movie.find().select("title poster genre");
    const counts = {};
    group.movieVotes.forEach(v => { const id = v.movie?._id?.toString(); if (id) counts[id] = (counts[id] || 0) + 1; });
    res.json({ group, movies, voteCounts: counts });
  } catch (err) { next(err); }
});

router.post("/:id/vote", async (req, res, next) => {
  try {
    const { movieId } = req.body;
    const [group, movie] = await Promise.all([Group.findById(req.params.id), Movie.findById(movieId)]);
    if (!group || !movie) return res.status(404).json({ message: "Group or movie not found." });
    if (!isMember(group, req.user._id)) return res.status(403).json({ message: "Only group members can vote." });
    group.movieVotes = group.movieVotes.filter(v => v.user.toString() !== req.user._id.toString());
    group.movieVotes.push({ movie: movieId, user: req.user._id });
    await group.save();
    const populated = await Group.findById(group._id).populate("movieVotes.movie", "title poster");
    const counts = {};
    populated.movieVotes.forEach(v => { const id = v.movie._id.toString(); counts[id] = (counts[id] || 0) + 1; });
    req.io.to(group._id.toString()).emit("voteUpdated", { voteCounts: counts });
    res.json({ message: "Your vote has been saved.", voteCounts: counts });
  } catch (err) { next(err); }
});

export default router;
