const mongoose = require('mongoose');

const trainerSchema = new mongoose.Schema({
  name:           { type: String, required: true },
  specialization: { type: String },
  bio:            { type: String },
  phone:          { type: String },
  email:          { type: String },
  createdAt:      { type: Date, default: Date.now }
});

module.exports = mongoose.model('Trainer', trainerSchema);
