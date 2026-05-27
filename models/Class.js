const mongoose = require('mongoose');

const classSchema = new mongoose.Schema({
  title:     { type: String, required: true },
  type:      { type: String, enum: ['yoga', 'cardio', 'strength', 'pilates'], required: true },
  trainerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trainer', required: true },
  schedule:  { type: Date, required: true },
  duration:  { type: Number, required: true },
  capacity:  { type: Number, required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Class', classSchema);
