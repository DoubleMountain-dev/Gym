const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Class = require('../models/Class');
const { auth, adminOnly } = require('../middleware/auth');

// GET all (admin) or my bookings (member)
router.get('/', auth, async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { userId: req.user.id };
    const bookings = await Booking.find(filter)
      .populate('userId', 'username email')
      .populate({ path: 'classId', populate: { path: 'trainerId', select: 'name' } })
      .sort({ bookedAt: -1 });
    res.json(bookings);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST book a class
router.post('/', auth, async (req, res) => {
  try {
    const { classId } = req.body;
    const userId = req.user.id;

    // Check capacity
    const cls = await Class.findById(classId);
    if (!cls) return res.status(404).json({ message: 'Class not found' });

    const confirmedCount = await Booking.countDocuments({ classId, status: 'confirmed' });
    if (confirmedCount >= cls.capacity) return res.status(400).json({ message: 'Class is full' });

    // Check duplicate
    const existing = await Booking.findOne({ userId, classId, status: 'confirmed' });
    if (existing) return res.status(400).json({ message: 'Already booked' });

    const booking = await Booking.create({ userId, classId });
    const populated = await booking.populate([
      { path: 'userId', select: 'username email' },
      { path: 'classId', populate: { path: 'trainerId', select: 'name' } }
    ]);
    res.status(201).json(populated);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// PATCH cancel
router.patch('/:id/cancel', auth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Not found' });
    if (req.user.role !== 'admin' && booking.userId.toString() !== req.user.id)
      return res.status(403).json({ message: 'Forbidden' });

    booking.status = 'cancelled';
    await booking.save();
    res.json(booking);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE (admin)
router.delete('/:id', auth, adminOnly, async (req, res) => {
  try {
    await Booking.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
