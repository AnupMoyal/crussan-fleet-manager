const mongoose = require('mongoose');

const TripSchema = new mongoose.Schema({
  truckId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Truck',
    required: true
  },
  truckNumber: {
    type: String,
    required: true
  },
  driverName: {
    type: String
  },
  fromLocation: {
    type: String,
    required: [true, 'From location is required'],
    trim: true
  },
  toLocation: {
    type: String,
    required: [true, 'To location is required'],
    trim: true
  },
  weightTons: {
    type: Number,
    required: [true, 'Weight is required'],
    min: 0
  },
  ratePerTon: {
    type: Number,
    required: [true, 'Rate per ton is required'],
    min: 0
  },
  distanceKm: {
    type: Number,
    default: 0
  },
  totalEarning: {
    type: Number,
    default: 0
  },
  goodsType: {
    type: String,
    default: ''
  },
  challanImage: {
    type: String,
    default: ''
  },
  challanNumber: {
    type: String,
    default: ''
  },
  tripDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['completed', 'ongoing', 'cancelled'],
    default: 'completed'
  },
  notes: {
    type: String,
    default: ''
  }
}, { timestamps: true });

// Auto-calculate total earning before save
TripSchema.pre('save', function(next) {
  this.totalEarning = this.weightTons * this.ratePerTon;
  next();
});

module.exports = mongoose.model('Trip', TripSchema);
