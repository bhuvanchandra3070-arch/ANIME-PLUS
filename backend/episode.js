const mongoose = require("mongoose");

const episodeSchema = new mongoose.Schema({
  animeTitle: { type: String, required: true, trim: true, maxlength: 160 },
  seasonNumber: { type: Number, default: 1, min: 1 },
  episodeNumber: { type: Number, required: true, min: 1 },
  episodeTitle: { type: String, trim: true, maxlength: 160, default: "" },
  language: { type: String, enum: ["Japanese", "Telugu", "Hindi", "English", "Other"], default: "Japanese" },
  videoUrl: { type: String, required: true, trim: true },
  thumbnailUrl: { type: String, trim: true, default: "" },
  status: { type: String, enum: ["pending", "published", "rejected"], default: "pending" },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  reviewedAt: Date
}, { timestamps: true });

module.exports = mongoose.models.Episode || mongoose.model("Episode", episodeSchema);
