const express = require('express');
const router = express.Router();
const Truck = require('../models/Truck');
const Trip = require('../models/Trip');

// GET dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    const [
      totalTrucks,
      runningTrucks,
      idleTrucks,
      monthlyTrips,
      totalTripsAllTime
    ] = await Promise.all([
      Truck.countDocuments(),
      Truck.countDocuments({ status: 'running' }),
      Truck.countDocuments({ status: 'idle' }),
      Trip.aggregate([
        { $match: { tripDate: { $gte: startOfMonth, $lte: endOfMonth } } },
        {
          $group: {
            _id: null,
            totalEarning: { $sum: '$totalEarning' },
            totalTrips: { $sum: 1 },
            totalWeight: { $sum: '$weightTons' },
            totalDistance: { $sum: '$distanceKm' }
          }
        }
      ]),
      Trip.countDocuments()
    ]);

    // Last 6 months earnings chart data
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);

    const earningsChart = await Trip.aggregate([
      { $match: { tripDate: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            month: { $month: '$tripDate' },
            year: { $year: '$tripDate' }
          },
          totalEarning: { $sum: '$totalEarning' },
          totalTrips: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Recent trips
    const recentTrips = await Trip.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('truckId', 'truckNumber type');

    const monthStats = monthlyTrips[0] || { totalEarning: 0, totalTrips: 0, totalWeight: 0, totalDistance: 0 };

    res.json({
      success: true,
      data: {
        totalTrucks,
        runningTrucks,
        idleTrucks,
        monthlyEarning: monthStats.totalEarning,
        monthlyTrips: monthStats.totalTrips,
        monthlyWeight: monthStats.totalWeight,
        monthlyDistance: monthStats.totalDistance,
        totalTripsAllTime,
        earningsChart,
        recentTrips
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
