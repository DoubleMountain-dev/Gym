const express = require('express');
const router = express.Router();
const Class = require('../models/Class');
const { auth, adminOnly } = require('../middleware/auth');

// GET all with filters
router.get('/', auth, async (req, res) => {
  try {
    const { type, trainerId, dateFrom, dateTo, search } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (trainerId) filter.trainerId = trainerId;
    if (dateFrom || dateTo) {
      filter.schedule = {};
      if (dateFrom) filter.schedule.$gte = new Date(dateFrom);
      if (dateTo) filter.schedule.$lte = new Date(dateTo);
    }
    if (search) filter.title = { $regex: search, $options: 'i' };

    const classes = await Class.find(filter).populate('trainerId', 'name specialization').sort({ schedule: 1 });
    res.json(classes);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET one
router.get('/:id', auth, async (req, res) => {
  try {
    const cls = await Class.findById(req.params.id).populate('trainerId', 'name specialization email phone');
    if (!cls) return res.status(404).json({ message: 'Not found' });
    res.json(cls);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST create
router.post('/', auth, adminOnly, async (req, res) => {
  try {
    const cls = await Class.create(req.body);
    const populated = await cls.populate('trainerId', 'name specialization');
    res.status(201).json(populated);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// PUT update
router.put('/:id', auth, adminOnly, async (req, res) => {
  try {
    const cls = await Class.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate('trainerId', 'name specialization');
    if (!cls) return res.status(404).json({ message: 'Not found' });
    res.json(cls);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// DELETE
router.delete('/:id', auth, adminOnly, async (req, res) => {
  try {
    await Class.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
