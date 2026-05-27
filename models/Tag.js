const mongoose = require('mongoose');

const tagSchema = new mongoose.Schema({
  label:    { type: String, required: true, unique: true },
  classIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Class' }]
});

module.exports = mongoose.model('Tag', tagSchema);
