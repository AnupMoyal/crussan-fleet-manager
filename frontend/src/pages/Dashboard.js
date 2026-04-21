import React, { useState, useEffect } from 'react';
import { getDashboardStats } from '../utils/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import {
  FiTruck, FiNavigation, FiPackage, FiDollarSign,
  FiTrendingUp, FiActivity, FiCalendar
} from 'react-icons/fi';
import { FiBarChart2 } from "react-icons/fi";

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <div className="text-2xl font-display tracking-wide text-white">{value}</div>
        <div className="text-sm text-slate-400 font-body">{label}</div>
        {sub && <div className="text-xs text-slate-600 mt-0.5">{sub}</div>}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats()
      .then(res => setStats(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const chartData = stats?.earningsChart?.map(d => ({
    month: MONTH_NAMES[(d._id.month - 1)],
    earning: d.totalEarning,
    trips: d.totalTrips
  })) || [];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-4xl text-white tracking-widest">DASHBOARD</h1>
        <p className="text-slate-500 text-sm font-body mt-1">
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={FiTruck} label="Total Trucks" color="bg-blue-600"
          value={stats?.totalTrucks || 0}
          sub={`${stats?.runningTrucks || 0} running · ${stats?.idleTrucks || 0} idle`}
        />
        <StatCard
          icon={FiDollarSign} label="This Month Earning" color="bg-emerald-600"
          value={`₹${((stats?.monthlyEarning || 0) / 1000).toFixed(1)}K`}
          sub={`${stats?.monthlyTrips || 0} trips completed`}
        />
        <StatCard
          icon={FiPackage} label="Monthly Load" color="bg-orange-500"
          value={`${(stats?.monthlyWeight || 0).toFixed(1)}T`}
          sub="Tons transported this month"
        />
        <StatCard
          icon={FiActivity} label="Total Trips" color="bg-purple-600"
          value={stats?.totalTripsAllTime || 0}
          sub="All time trips"
        />
      </div>

      {/* Chart + Recent Trips */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Earnings Chart */}
        <div className="card xl:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <FiTrendingUp className="text-blue-400" size={18} />
            <h2 className="font-sans font-semibold text-white">Monthly Earnings (Last 6 Months)</h2>
          </div>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false}
                  tickFormatter={v => `₹${(v/1000).toFixed(0)}K`} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }}
                  formatter={v => [`₹${v.toLocaleString('en-IN')}`, 'Earning']}
                />
                <Bar dataKey="earning" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-52 text-slate-600">
              <div className="text-center">
                <FiBarChart2 size={40} className="mx-auto mb-2 opacity-30" />
                <p className="text-sm">No trip data yet. Add trips to see chart.</p>
              </div>
            </div>
          )}
        </div>

        {/* Fleet Status */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <FiTruck className="text-blue-400" size={18} />
            <h2 className="font-sans font-semibold text-white">Fleet Status</h2>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
              <span className="text-sm text-emerald-400 font-semibold">🟢 Running</span>
              <span className="font-display text-2xl text-emerald-400">{stats?.runningTrucks || 0}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
              <span className="text-sm text-yellow-400 font-semibold">🟡 Idle</span>
              <span className="font-display text-2xl text-yellow-400">{stats?.idleTrucks || 0}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-red-500/10 rounded-lg border border-red-500/20">
              <span className="text-sm text-red-400 font-semibold">🔴 Maintenance</span>
              <span className="font-display text-2xl text-red-400">
                {(stats?.totalTrucks || 0) - (stats?.runningTrucks || 0) - (stats?.idleTrucks || 0)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Trips */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <FiCalendar className="text-blue-400" size={18} />
          <h2 className="font-sans font-semibold text-white">Recent Trips</h2>
        </div>
        {stats?.recentTrips?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-500 border-b border-slate-700/50">
                  <th className="text-left py-2 pr-4 font-medium">Truck</th>
                  <th className="text-left py-2 pr-4 font-medium">Route</th>
                  <th className="text-left py-2 pr-4 font-medium">Weight</th>
                  <th className="text-left py-2 pr-4 font-medium">Earning</th>
                  <th className="text-left py-2 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentTrips.map(trip => (
                  <tr key={trip._id} className="border-b border-slate-800 hover:bg-slate-800/50 transition-colors">
                    <td className="py-3 pr-4">
                      <span className="font-semibold text-blue-400">{trip.truckNumber}</span>
                    </td>
                    <td className="py-3 pr-4 text-slate-300">{trip.fromLocation} → {trip.toLocation}</td>
                    <td className="py-3 pr-4 text-slate-400">{trip.weightTons}T</td>
                    <td className="py-3 pr-4 text-emerald-400 font-semibold">
                      ₹{trip.totalEarning?.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 text-slate-500">
                      {new Date(trip.tripDate).toLocaleDateString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-slate-600">
            <p>No trips recorded yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
