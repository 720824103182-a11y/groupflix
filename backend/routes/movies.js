import express from "express";
import Movie from "../models/Movie.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.search) filter.title = { $regex: req.query.search, $options: "i" };
    if (req.query.genre && req.query.genre !== "All") filter.genre = req.query.genre;
    const movies = await Movie.find(filter).sort({ createdAt: -1 });
    res.json({ movies });
  } catch (err) { next(err); }
});

router.post("/", protect, adminOnly, async (req, res, next) => {
  try { res.status(201).json({ movie: await Movie.create(req.body) }); }
  catch (err) { next(err); }
});
router.put("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const movie = await Movie.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!movie) return res.status(404).json({ message: "Movie not found." });
    res.json({ movie });
  } catch (err) { next(err); }
});
router.delete("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    const movie = await Movie.findByIdAndDelete(req.params.id);
    if (!movie) return res.status(404).json({ message: "Movie not found." });
    res.json({ message: "Movie deleted." });
  } catch (err) { next(err); }
});
export default router;
