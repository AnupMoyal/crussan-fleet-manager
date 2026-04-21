const express = require('express');
const router = express.Router();
const Truck = require('../models/Truck');
const upload = require('../middleware/upload');

// GET all trucks
router.get('/', async (req, res) => {
  try {
    const trucks = await Truck.find().sort({ createdAt: -1 });
    res.json({ success: true, data: trucks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET single truck
router.get('/:id', async (req, res) => {
  try {
    const truck = await Truck.findById(req.params.id);
    if (!truck) return res.status(404).json({ success: false, message: 'Truck not found' });
    res.json({ success: true, data: truck });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST create truck
router.post('/', async (req, res) => {
  try {
    const truck = new Truck(req.body);
    const saved = await truck.save();
    res.status(201).json({ success: true, data: saved });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT update truck
router.put('/:id', async (req, res) => {
  try {
    const truck = await Truck.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!truck) return res.status(404).json({ success: false, message: 'Truck not found' });
    res.json({ success: true, data: truck });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE truck
router.delete('/:id', async (req, res) => {
  try {
    const truck = await Truck.findByIdAndDelete(req.params.id);
    if (!truck) return res.status(404).json({ success: false, message: 'Truck not found' });
    res.json({ success: true, message: 'Truck deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET trucks for sale
router.get('/sale/listings', async (req, res) => {
  try {
    const trucks = await Truck.find({ isForSale: true }).sort({ createdAt: -1 });
    res.json({ success: true, data: trucks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
