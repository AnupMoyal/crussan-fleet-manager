const mongoose = require('mongoose');

const TruckSchema = new mongoose.Schema({
  truckNumber: {
    type: String,
    required: [true, 'Truck number is required'],
    unique: true,
    uppercase: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['12-tire', '10-tire'],
    required: true
  },
  driverName: {
    type: String,
    required: [true, 'Driver name is required'],
    trim: true
  },
  driverPhone: {
    type: String,
    trim: true
  },
  currentRoute: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['running', 'idle', 'maintenance'],
    default: 'idle'
  },
  isForSale: {
    type: Boolean,
    default: false
  },
  salePrice: {
    type: Number,
    default: 0
  },
  saleYear: {
    type: Number
  },
  saleKm: {
    type: Number
  },
  saleDescription: {
    type: String
  },
  saleImages: [{
    type: String
  }]
}, { timestamps: true });

module.exports = mongoose.model('Truck', TruckSchema);
