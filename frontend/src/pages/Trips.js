import React, { useState, useEffect, useRef } from 'react';
import { getTrips, getTrucks, createTrip, deleteTrip } from '../utils/api';
import toast from 'react-hot-toast';
import {
  FiPlus, FiTrash2, FiX, FiSave, FiUpload, FiEye, FiClipboard
} from 'react-icons/fi';

const EMPTY_FORM = {
  truckId: '', fromLocation: '', toLocation: '',
  weightTons: '', ratePerTon: '', distanceKm: '',
  goodsType: '', challanNumber: '', tripDate: new Date().toISOString().split('T')[0],
  notes: '', status: 'completed'
};

function TripModal({ trucks, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [challanFile, setChallanFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef();

  const totalEarning = (parseFloat(form.weightTons) || 0) * (parseFloat(form.ratePerTon) || 0);

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setChallanFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.truckId) { toast.error('Select a truck!'); return; }
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (challanFile) fd.append('challanImage', challanFile);
      await createTrip(fd);
      toast.success('Trip added successfully! 🚛');
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving trip');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-slate-700 sticky top-0 bg-slate-900 z-10">
          <h2 className="font-display text-2xl tracking-widest text-white">ADD NEW TRIP</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><FiX size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Truck Select */}
          <div>
            <label className="label">Select Truck *</label>
            <select className="input-field" required value={form.truckId}
              onChange={e => setForm({ ...form, truckId: e.target.value })}>
              <option value="">-- Select Truck --</option>
              {trucks.map(t => (
                <option key={t._id} value={t._id}>
                  {t.truckNumber} ({t.type}) - {t.driverName}
                </option>
              ))}
            </select>
          </div>

          {/* Route */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">From *</label>
              <input className="input-field" placeholder="Loading point" required
                value={form.fromLocation}
                onChange={e => setForm({ ...form, fromLocation: e.target.value })} />
            </div>
            <div>
              <label className="label">To *</label>
              <input className="input-field" placeholder="Unloading point" required
                value={form.toLocation}
                onChange={e => setForm({ ...form, toLocation: e.target.value })} />
            </div>
          </div>

          {/* Weight, Rate, Distance */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">Weight (Tons) *</label>
              <input className="input-field" type="number" step="0.1" min="0" placeholder="25" required
                value={form.weightTons}
                onChange={e => setForm({ ...form, weightTons: e.target.value })} />
            </div>
            <div>
              <label className="label">Rate/Ton (₹) *</label>
              <input className="input-field" type="number" min="0" placeholder="1200" required
                value={form.ratePerTon}
                onChange={e => setForm({ ...form, ratePerTon: e.target.value })} />
            </div>
            <div>
              <label className="label">Distance (KM)</label>
              <input className="input-field" type="number" min="0" placeholder="350"
                value={form.distanceKm}
                onChange={e => setForm({ ...form, distanceKm: e.target.value })} />
            </div>
          </div>

          {/* Auto Earning Display */}
          {totalEarning > 0 && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-3 flex items-center justify-between">
              <span className="text-emerald-400 text-sm font-semibold">Total Earning</span>
              <span className="font-display text-2xl text-emerald-400">
                ₹{totalEarning.toLocaleString('en-IN')}
              </span>
            </div>
          )}

          {/* Goods & Challan Number */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Goods Type</label>
              <input className="input-field" placeholder="e.g. Sand, Gravel, Iron"
                value={form.goodsType}
                onChange={e => setForm({ ...form, goodsType: e.target.value })} />
            </div>
            <div>
              <label className="label">Challan Number</label>
              <input className="input-field" placeholder="CH-2024-001"
                value={form.challanNumber}
                onChange={e => setForm({ ...form, challanNumber: e.target.value })} />
            </div>
          </div>

          {/* Date & Status */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Trip Date</label>
              <input className="input-field" type="date"
                value={form.tripDate}
                onChange={e => setForm({ ...form, tripDate: e.target.value })} />
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input-field" value={form.status}
                onChange={e => setForm({ ...form, status: e.target.value })}>
                <option value="completed">Completed</option>
                <option value="ongoing">Ongoing</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Challan Image Upload */}
          <div>
            <label className="label">Challan Photo (Optional)</label>
            <div
              onClick={() => fileRef.current.click()}
              className="border-2 border-dashed border-slate-600 hover:border-blue-500 rounded-xl p-4 cursor-pointer transition-colors text-center"
            >
              {preview ? (
                <div className="relative">
                  <img src={preview} alt="Challan preview" className="max-h-40 mx-auto rounded-lg object-contain" />
                  <p className="text-xs text-slate-500 mt-2">Click to change</p>
                </div>
              ) : (
                <div className="py-4">
                  <FiUpload size={28} className="mx-auto text-slate-600 mb-2" />
                  <p className="text-sm text-slate-500">Click to upload challan photo</p>
                  <p className="text-xs text-slate-600 mt-1">JPG, PNG up to 5MB</p>
                </div>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
          </div>

          {/* Notes */}
          <div>
            <label className="label">Notes</label>
            <textarea className="input-field resize-none" rows={2} placeholder="Any extra notes..."
              value={form.notes}
              onChange={e => setForm({ ...form, notes: e.target.value })} />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
              <FiSave size={16} />
              {saving ? 'Saving...' : 'Save Trip'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Trips() {
  const [trips, setTrips] = useState([]);
  const [trucks, setTrucks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [viewImage, setViewImage] = useState(null);
  const [filterTruck, setFilterTruck] = useState('');

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      getTrips(filterTruck ? { truckId: filterTruck } : {}),
      getTrucks()
    ])
      .then(([tripsRes, trucksRes]) => {
        setTrips(tripsRes.data.data);
        setTrucks(trucksRes.data.data);
      })
      .catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [filterTruck]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this trip?')) return;
    try {
      await deleteTrip(id);
      toast.success('Trip deleted');
      fetchData();
    } catch {
      toast.error('Delete failed');
    }
  };

  const statusColor = {
    completed: 'text-emerald-400',
    ongoing: 'text-yellow-400',
    cancelled: 'text-red-400'
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl text-white tracking-widest">TRIPS & CHALLANS</h1>
          <p className="text-slate-500 text-sm mt-1">{trips.length} trips recorded</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <FiPlus size={18} /> Add Trip
        </button>
      </div>

      {/* Filter */}
      <div className="flex gap-3 flex-wrap items-center">
        <span className="text-sm text-slate-500">Filter by truck:</span>
        <select className="input-field w-auto"
          value={filterTruck} onChange={e => setFilterTruck(e.target.value)}>
          <option value="">All Trucks</option>
          {trucks.map(t => (
            <option key={t._id} value={t._id}>{t.truckNumber} - {t.driverName}</option>
          ))}
        </select>
      </div>

      {/* Trips Table */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : trips.length === 0 ? (
        <div className="card text-center py-16">
          <FiClipboard size={48} className="mx-auto text-slate-700 mb-3" />
          <p className="text-slate-500">No trips found. Add your first trip!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {trips.map(trip => (
            <div key={trip._id} className="card hover:border-slate-600 transition-all group">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                {/* Main Info */}
                <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <div className="text-xs text-slate-500 mb-0.5">Truck</div>
                    <div className="font-semibold text-blue-400">{trip.truckNumber}</div>
                    <div className="text-xs text-slate-500">{trip.driverName}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 mb-0.5">Route</div>
                    <div className="text-sm text-slate-300 font-medium">{trip.fromLocation}</div>
                    <div className="text-xs text-slate-500">→ {trip.toLocation}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 mb-0.5">Load</div>
                    <div className="text-sm text-slate-300">{trip.weightTons}T</div>
                    <div className="text-xs text-slate-500">₹{trip.ratePerTon}/ton</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 mb-0.5">Earning</div>
                    <div className="font-display text-xl text-emerald-400">
                      ₹{trip.totalEarning?.toLocaleString('en-IN')}
                    </div>
                    <div className={`text-xs ${statusColor[trip.status] || 'text-slate-500'} capitalize`}>
                      {trip.status}
                    </div>
                  </div>
                </div>

                {/* Right side */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <div className="text-right mr-2">
                    <div className="text-xs text-slate-500">
                      {new Date(trip.tripDate).toLocaleDateString('en-IN')}
                    </div>
                    {trip.goodsType && (
                      <div className="text-xs text-slate-600">{trip.goodsType}</div>
                    )}
                  </div>
                  {trip.challanImage && (
                    <button
                      onClick={() => setViewImage(`http://localhost:5000${trip.challanImage}`)}
                      className="p-2 text-slate-400 hover:text-blue-400 hover:bg-slate-800 rounded-lg transition-colors"
                      title="View Challan"
                    >
                      <FiEye size={16} />
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(trip._id)}
                    className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <FiTrash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      {showModal && (
        <TripModal
          trucks={trucks}
          onClose={() => setShowModal(false)}
          onSave={() => { setShowModal(false); fetchData(); }}
        />
      )}

      {viewImage && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setViewImage(null)}>
          <div className="relative max-w-2xl w-full">
            <button className="absolute -top-10 right-0 text-white hover:text-slate-300">
              <FiX size={24} />
            </button>
            <img src={viewImage} alt="Challan" className="w-full rounded-xl shadow-2xl" />
          </div>
        </div>
      )}
    </div>
  );
}
