import React, { useState, useEffect } from 'react';
import { getTrucks, createTruck, updateTruck, deleteTruck } from '../utils/api';
import toast from 'react-hot-toast';
import {
  FiTruck, FiPlus, FiEdit2, FiTrash2, FiPhone, FiMapPin, FiX, FiSave
} from 'react-icons/fi';

const EMPTY_FORM = {
  truckNumber: '', type: '12-tire', driverName: '',
  driverPhone: '', currentRoute: '', status: 'idle'
};

function TruckModal({ truck, onClose, onSave }) {
  const [form, setForm] = useState(truck || EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (truck?._id) {
        await updateTruck(truck._id, form);
        toast.success('Truck updated!');
      } else {
        await createTruck(form);
        toast.success('Truck added!');
      }
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving truck');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-slate-700">
          <h2 className="font-display text-2xl tracking-widest text-white">
            {truck ? 'EDIT TRUCK' : 'ADD TRUCK'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><FiX size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Truck Number *</label>
              <input className="input-field uppercase" placeholder="MH12AB1234" required
                value={form.truckNumber}
                onChange={e => setForm({ ...form, truckNumber: e.target.value.toUpperCase() })} />
            </div>
            <div>
              <label className="label">Type *</label>
              <select className="input-field" value={form.type}
                onChange={e => setForm({ ...form, type: e.target.value })}>
                <option value="12-tire">12-Tire</option>
                <option value="10-tire">10-Tire</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label">Driver Name *</label>
            <input className="input-field" placeholder="Driver ka naam" required
              value={form.driverName}
              onChange={e => setForm({ ...form, driverName: e.target.value })} />
          </div>
          <div>
            <label className="label">Driver Phone</label>
            <input className="input-field" placeholder="9876543210" type="tel"
              value={form.driverPhone}
              onChange={e => setForm({ ...form, driverPhone: e.target.value })} />
          </div>
          <div>
            <label className="label">Current Route</label>
            <input className="input-field" placeholder="Mumbai → Pune"
              value={form.currentRoute}
              onChange={e => setForm({ ...form, currentRoute: e.target.value })} />
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input-field" value={form.status}
              onChange={e => setForm({ ...form, status: e.target.value })}>
              <option value="running">Running</option>
              <option value="idle">Idle</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
              <FiSave size={16} />
              {saving ? 'Saving...' : 'Save Truck'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Trucks() {
  const [trucks, setTrucks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editTruck, setEditTruck] = useState(null);
  const [filter, setFilter] = useState('all');

  const fetchTrucks = () => {
    setLoading(true);
    getTrucks()
      .then(res => setTrucks(res.data.data))
      .catch(() => toast.error('Failed to load trucks'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchTrucks(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this truck?')) return;
    try {
      await deleteTruck(id);
      toast.success('Truck deleted');
      fetchTrucks();
    } catch {
      toast.error('Delete failed');
    }
  };

  const filteredTrucks = filter === 'all' ? trucks : trucks.filter(t => t.status === filter);

  const StatusBadge = ({ status }) => {
    const map = {
      running: 'badge-running',
      idle: 'badge-idle',
      maintenance: 'badge-maintenance'
    };
    return <span className={map[status] || 'badge-idle'}>{status}</span>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl text-white tracking-widest">MY TRUCKS</h1>
          <p className="text-slate-500 text-sm mt-1">{trucks.length} trucks registered</p>
        </div>
        <button
          className="btn-primary"
          onClick={() => { setEditTruck(null); setShowModal(true); }}
        >
          <FiPlus size={18} /> Add Truck
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        {['all', 'running', 'idle', 'maintenance'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all capitalize
              ${filter === s ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>
            {s === 'all' ? `All (${trucks.length})` : s}
          </button>
        ))}
      </div>

      {/* Trucks Grid */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filteredTrucks.length === 0 ? (
        <div className="card text-center py-16">
          <FiTruck size={48} className="mx-auto text-slate-700 mb-3" />
          <p className="text-slate-500">No trucks found. Add your first truck!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredTrucks.map(truck => (
            <div key={truck._id} className="card group hover:border-blue-500/50 transition-all duration-200">
              {/* Truck Header */}
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-2xl text-white tracking-widest">{truck.truckNumber}</span>
                    <StatusBadge status={truck.status} />
                  </div>
                  <span className="text-xs text-slate-500 bg-slate-800 px-2 py-0.5 rounded mt-1 inline-block">
                    {truck.type}
                  </span>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => { setEditTruck(truck); setShowModal(true); }}
                    className="p-2 text-slate-400 hover:text-blue-400 hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    <FiEdit2 size={15} />
                  </button>
                  <button
                    onClick={() => handleDelete(truck._id)}
                    className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    <FiTrash2 size={15} />
                  </button>
                </div>
              </div>

              {/* Driver Info */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-7 h-7 bg-slate-800 rounded-full flex items-center justify-center text-base">
                    👤
                  </div>
                  <span className="text-slate-300 font-medium">{truck.driverName}</span>
                </div>
                {truck.driverPhone && (
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <FiPhone size={13} />
                    <a href={`tel:${truck.driverPhone}`} className="hover:text-blue-400 transition-colors">
                      {truck.driverPhone}
                    </a>
                  </div>
                )}
                {truck.currentRoute && (
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <FiMapPin size={13} />
                    <span>{truck.currentRoute}</span>
                  </div>
                )}
              </div>

              {/* Status bar at bottom */}
              <div className={`mt-4 h-1 rounded-full ${
                truck.status === 'running' ? 'bg-emerald-500' :
                truck.status === 'idle' ? 'bg-yellow-500' : 'bg-red-500'
              }`} />
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <TruckModal
          truck={editTruck}
          onClose={() => setShowModal(false)}
          onSave={() => { setShowModal(false); fetchTrucks(); }}
        />
      )}
    </div>
  );
}
