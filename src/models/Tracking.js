const mongoose = require('mongoose');

const TrackingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  logType: { type: String, required: true }, // water, weight, sleep, mood, exercise, bp, bloodSugar, symptom
  valueDouble: { type: Number },
  valueString: { type: String },
  timestamp: { type: Date, required: true },
  isSynced: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Tracking', TrackingSchema);
