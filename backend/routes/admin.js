const express = require("express");
const router = express.Router();
const protect = require("../auth");
const User = require("../user");
const Episode = require("../episode");

async function requireAdmin(req, res, next) {
  try {
    const configuredAdmin = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
    if (!configuredAdmin) {
      return res.status(503).json({ success: false, message: "Admin access is not configured. Set ADMIN_EMAIL in the backend environment." });
    }
    const user = await User.findById(req.userId).select("email");
    if (!user || user.email.toLowerCase() !== configuredAdmin) {
      return res.status(403).json({ success: false, message: "Admin access only." });
    }
    req.adminUser = user;
    next();
  } catch (error) {
    res.status(500).json({ success: false, message: "Could not verify admin access." });
  }
}

router.use(protect, requireAdmin);

router.get("/episodes", async (req, res) => {
  const episodes = await Episode.find().sort({ createdAt: -1 }).limit(300).lean();
  res.json({ success: true, episodes });
});

router.post("/episodes", async (req, res) => {
  try {
    const { animeTitle, seasonNumber, episodeNumber, episodeTitle, language, videoUrl, thumbnailUrl } = req.body;
    if (!animeTitle || !episodeNumber || !videoUrl) {
      return res.status(400).json({ success: false, message: "Anime title, episode number and authorized video URL are required." });
    }
    let parsed;
    try { parsed = new URL(videoUrl); } catch { return res.status(400).json({ success: false, message: "Enter a valid video URL." }); }
    if (!["https:"].includes(parsed.protocol)) {
      return res.status(400).json({ success: false, message: "Only HTTPS video URLs are accepted." });
    }
    const episode = await Episode.create({
      animeTitle, seasonNumber: Number(seasonNumber) || 1, episodeNumber: Number(episodeNumber),
      episodeTitle: episodeTitle || "", language: language || "Japanese",
      videoUrl: parsed.toString(), thumbnailUrl: thumbnailUrl || "",
      status: "pending", createdBy: req.userId
    });
    res.status(201).json({ success: true, episode, message: "Episode saved as pending. Publish it after verifying distribution rights." });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message || "Could not add episode." });
  }
});

router.patch("/episodes/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    if (!["published", "rejected", "pending"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid episode status." });
    }
    const episode = await Episode.findByIdAndUpdate(req.params.id, { status, reviewedAt: new Date() }, { new: true, runValidators: true });
    if (!episode) return res.status(404).json({ success: false, message: "Episode not found." });
    res.json({ success: true, episode });
  } catch (error) {
    res.status(400).json({ success: false, message: "Could not update episode status." });
  }
});

router.delete("/episodes/:id", async (req, res) => {
  const episode = await Episode.findByIdAndDelete(req.params.id);
  if (!episode) return res.status(404).json({ success: false, message: "Episode not found." });
  res.json({ success: true, message: "Episode metadata deleted." });
});

module.exports = router;
