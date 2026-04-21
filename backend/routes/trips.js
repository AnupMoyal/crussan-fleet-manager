const express = require('express');
const router = express.Router();
const Trip = require('../models/Trip');
const Truck = require('../models/Truck');
const upload = require('../middleware/upload');
const path = require('path');

// GET all trips
router.get('/', async (req, res) => {
  try {
    const { truckId, month, year } = req.query;
    let filter = {};
    if (truckId) filter.truckId = truckId;
    if (month && year) {
      const start = new Date(year, month - 1, 1);
      const end = new Date(year, month, 0, 23, 59, 59);
      filter.tripDate = { $gte: start, $lte: end };
    }
    const trips = await Trip.find(filter).populate('truckId', 'truckNumber type').sort({ tripDate: -1 });
    res.json({ success: true, data: trips });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST create trip (with optional challan image)
router.post('/', upload.single('challanImage'), async (req, res) => {
  try {
    const tripData = { ...req.body };
    if (req.file) {
      tripData.challanImage = `/uploads/${req.file.filename}`;
    }
    // Auto fill driver name from truck
    const truck = await Truck.findById(tripData.truckId);
    if (truck) {
      tripData.truckNumber = truck.truckNumber;
      tripData.driverName = truck.driverName;
      // Update truck status
      await Truck.findByIdAndUpdate(tripData.truckId, { status: 'running' });
    }
    const trip = new Trip(tripData);
    const saved = await trip.save();
    res.status(201).json({ success: true, data: saved });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT update trip
router.put('/:id', upload.single('challanImage'), async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (req.file) {
      updateData.challanImage = `/uploads/${req.file.filename}`;
    }
    // Recalculate earning
    if (updateData.weightTons && updateData.ratePerTon) {
      updateData.totalEarning = updateData.weightTons * updateData.ratePerTon;
    }
    const trip = await Trip.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' });
    res.json({ success: true, data: trip });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE trip
router.delete('/:id', async (req, res) => {
  try {
    const trip = await Trip.findByIdAndDelete(req.params.id);
    if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' });
    res.json({ success: true, message: 'Trip deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET monthly report
router.get('/report/monthly', async (req, res) => {
  try {
    const { year } = req.query;
    const currentYear = year || new Date().getFullYear();
    const report = await Trip.aggregate([
      {
        $match: {
          tripDate: {
            $gte: new Date(`${currentYear}-01-01`),
            $lte: new Date(`${currentYear}-12-31`)
          }
        }
      },
      {
        $group: {
          _id: { month: { $month: '$tripDate' }, truckNumber: '$truckNumber' },
          totalEarning: { $sum: '$totalEarning' },
          totalTrips: { $sum: 1 },
          totalWeight: { $sum: '$weightTons' },
          totalDistance: { $sum: '$distanceKm' }
        }
      },
      { $sort: { '_id.month': 1 } }
    ]);
    res.json({ success: true, data: report });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
