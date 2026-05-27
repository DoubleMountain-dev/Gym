const mongoose = require('mongoose');

const membershipSchema = new mongoose.Schema({
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true, required: true },
  plan:      { type: String, enum: ['basic', 'standard', 'premium'], required: true },
  startDate: { type: Date, required: true },
  endDate:   { type: Date, required: true },
  isActive:  { type: Boolean, default: true }
});

module.exports = mongoose.model('Membership', membershipSchema);
