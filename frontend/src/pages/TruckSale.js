import React, { useState, useEffect, useRef } from 'react';
import { getTrucksForSale, getTrucks, updateTruck } from '../utils/api';
import toast from 'react-hot-toast';
import { FiTag, FiPlus, FiX, FiSave, FiPhone, FiInfo } from 'react-icons/fi';

function SaleModal({ trucks, onClose, onSave }) {
  const [selectedTruck, setSelectedTruck] = useState('');
  const [form, setForm] = useState({ salePrice: '', saleYear: '', saleKm: '', saleDescription: '' });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTruck) { toast.error('Select a truck!'); return; }
    setSaving(true);
    try {
      await updateTruck(selectedTruck, { ...form, isForSale: true });
      toast.success('Truck listed for sale! 🎉');
      onSave();
    } catch (err) {
      toast.error('Failed to list truck');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-slate-700">
          <h2 className="font-display text-2xl tracking-widest text-white">LIST FOR SALE</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><FiX size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="label">Select Truck *</label>
            <select className="input-field" required value={selectedTruck}
              onChange={e => setSelectedTruck(e.target.value)}>
              <option value="">-- Select Truck --</option>
              {trucks.filter(t => !t.isForSale).map(t => (
                <option key={t._id} value={t._id}>
                  {t.truckNumber} ({t.type}) - {t.driverName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Sale Price (₹) *</label>
            <input className="input-field" type="number" required placeholder="e.g. 1500000"
              value={form.salePrice}
              onChange={e => setForm({ ...form, salePrice: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Year</label>
              <input className="input-field" type="number" placeholder="2019"
                value={form.saleYear}
                onChange={e => setForm({ ...form, saleYear: e.target.value })} />
            </div>
            <div>
              <label className="label">KM Driven</label>
              <input className="input-field" type="number" placeholder="250000"
                value={form.saleKm}
                onChange={e => setForm({ ...form, saleKm: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input-field resize-none" rows={3}
              placeholder="Good condition, new tyres, AC cabin..."
              value={form.saleDescription}
              onChange={e => setForm({ ...form, saleDescription: e.target.value })} />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
              <FiSave size={16} />
              {saving ? 'Listing...' : 'List for Sale'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function TruckSale() {
  const [listings, setListings] = useState([]);
  const [allTrucks, setAllTrucks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const fetchData = () => {
    setLoading(true);
    Promise.all([getTrucksForSale(), getTrucks()])
      .then(([saleRes, trucksRes]) => {
        setListings(saleRes.data.data);
        setAllTrucks(trucksRes.data.data);
      })
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const handleRemoveListing = async (id) => {
    if (!window.confirm('Remove this truck from sale listing?')) return;
    try {
      await updateTruck(id, { isForSale: false });
      toast.success('Listing removed');
      fetchData();
    } catch {
      toast.error('Failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl text-white tracking-widest">SELL TRUCK</h1>
          <p className="text-slate-500 text-sm mt-1">{listings.length} truck(s) listed for sale</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <FiPlus size={18} /> List a Truck
        </button>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 flex items-start gap-3">
        <FiInfo className="text-blue-400 flex-shrink-0 mt-0.5" size={18} />
        <div className="text-sm text-blue-300">
          <strong>Apni gaadi yahan list karo.</strong> Buyer tumse directly contact karega.
          Phone number dena zaroori hai truck details mein.
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : listings.length === 0 ? (
        <div className="card text-center py-16">
          <FiTag size={48} className="mx-auto text-slate-700 mb-3" />
          <p className="text-slate-500 mb-2">No trucks listed for sale.</p>
          <p className="text-slate-600 text-sm">Click "List a Truck" to add a listing.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {listings.map(truck => (
            <div key={truck._id} className="card border-slate-600 hover:border-orange-500/40 transition-all duration-200 relative overflow-hidden">
              {/* Sale Badge */}
              <div className="absolute top-3 right-3">
                <span className="bg-orange-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                  FOR SALE
                </span>
              </div>

              <div className="mb-4">
                <div className="font-display text-2xl text-white tracking-widest">{truck.truckNumber}</div>
                <div className="text-sm text-slate-500 mt-0.5">{truck.type}</div>
              </div>

              {/* Price */}
              <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-3 mb-4">
                <div className="text-xs text-orange-400 mb-0.5">Asking Price</div>
                <div className="font-display text-3xl text-orange-400">
                  ₹{(truck.salePrice / 100000).toFixed(1)}L
                </div>
              </div>

              {/* Details */}
              <div className="space-y-1.5 mb-4">
                {truck.saleYear && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Year</span>
                    <span className="text-slate-300">{truck.saleYear}</span>
                  </div>
                )}
                {truck.saleKm && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">KM Driven</span>
                    <span className="text-slate-300">{truck.saleKm?.toLocaleString('en-IN')} km</span>
                  </div>
                )}
                {truck.driverPhone && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Contact</span>
                    <a href={`tel:${truck.driverPhone}`}
                      className="text-blue-400 hover:text-blue-300 flex items-center gap-1">
                      <FiPhone size={12} /> {truck.driverPhone}
                    </a>
                  </div>
                )}
              </div>

              {truck.saleDescription && (
                <p className="text-xs text-slate-500 mb-4 leading-relaxed border-t border-slate-700 pt-3">
                  {truck.saleDescription}
                </p>
              )}

              <button
                onClick={() => handleRemoveListing(truck._id)}
                className="w-full text-center text-xs text-slate-600 hover:text-red-400 transition-colors py-1"
              >
                Remove listing
              </button>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <SaleModal
          trucks={allTrucks}
          onClose={() => setShowModal(false)}
          onSave={() => { setShowModal(false); fetchData(); }}
        />
      )}
    </div>
  );
}
