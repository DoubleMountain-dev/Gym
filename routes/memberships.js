const express = require('express');
const router = express.Router();
const Membership = require('../models/Membership');
const { auth, adminOnly } = require('../middleware/auth');

// GET all (admin) or my membership
router.get('/', auth, async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { userId: req.user.id };
    const memberships = await Membership.find(filter).populate('userId', 'username email');
    res.json(memberships);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET my membership
router.get('/my', auth, async (req, res) => {
  try {
    const membership = await Membership.findOne({ userId: req.user.id });
    res.json(membership);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST create
router.post('/', auth, adminOnly, async (req, res) => {
  try {
    const existing = await Membership.findOne({ userId: req.body.userId });
    if (existing) return res.status(400).json({ message: 'User already has a membership' });
    const membership = await Membership.create(req.body);
    const populated = await membership.populate('userId', 'username email');
    res.status(201).json(populated);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// PUT update
router.put('/:id', auth, adminOnly, async (req, res) => {
  try {
    const membership = await Membership.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate('userId', 'username email');
    if (!membership) return res.status(404).json({ message: 'Not found' });
    res.json(membership);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// DELETE
router.delete('/:id', auth, adminOnly, async (req, res) => {
  try {
    await Membership.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
