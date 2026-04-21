import React, { useState, useEffect } from 'react';
import { getMonthlyReport, getTrips, getTrucks } from '../utils/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend
} from 'recharts';
import { FiBarChart2, FiTrendingUp, FiDownload, FiPackage } from 'react-icons/fi';

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const COLORS = ['#3b82f6','#10b981','#f97316','#a855f7','#ef4444','#eab308','#06b6d4','#ec4899'];

function StatBox({ label, value, sub, color = 'text-white' }) {
  return (
    <div className="card text-center">
      <div className={`font-display text-3xl ${color}`}>{value}</div>
      <div className="text-sm text-slate-400 mt-1">{label}</div>
      {sub && <div className="text-xs text-slate-600 mt-0.5">{sub}</div>}
    </div>
  );
}

export default function Reports() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [reportData, setReportData] = useState([]);
  const [trips, setTrips] = useState([]);
  const [trucks, setTrucks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      getMonthlyReport(year),
      getTrips(),
      getTrucks()
    ])
      .then(([reportRes, tripsRes, trucksRes]) => {
        setReportData(reportRes.data.data);
        setTrips(tripsRes.data.data);
        setTrucks(trucksRes.data.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [year]);

  // Build monthly chart data (fill all 12 months)
  const monthlyChart = Array.from({ length: 12 }, (_, i) => {
    const monthData = reportData.filter(d => d._id.month === i + 1);
    return {
      month: MONTH_NAMES[i],
      earning: monthData.reduce((s, d) => s + d.totalEarning, 0),
      trips: monthData.reduce((s, d) => s + d.totalTrips, 0),
      weight: monthData.reduce((s, d) => s + d.totalWeight, 0),
    };
  });

  // Truck-wise pie chart data
  const truckWise = trucks.map((truck, i) => {
    const truckTrips = trips.filter(t => t.truckNumber === truck.truckNumber);
    const totalEarning = truckTrips.reduce((s, t) => s + (t.totalEarning || 0), 0);
    return { name: truck.truckNumber, value: totalEarning, color: COLORS[i % COLORS.length] };
  }).filter(t => t.value > 0);

  // Summary stats
  const totalEarning = monthlyChart.reduce((s, m) => s + m.earning, 0);
  const totalTrips = monthlyChart.reduce((s, m) => s + m.trips, 0);
  const totalWeight = monthlyChart.reduce((s, m) => s + m.weight, 0);
  const avgPerTrip = totalTrips > 0 ? totalEarning / totalTrips : 0;

  // Best month
  const bestMonth = monthlyChart.reduce((best, m) => m.earning > best.earning ? m : best, { month: '-', earning: 0 });

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl text-white tracking-widest">REPORTS</h1>
          <p className="text-slate-500 text-sm mt-1">Yearly performance overview</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            className="input-field w-auto"
            value={year}
            onChange={e => setYear(parseInt(e.target.value))}
          >
            {[2022, 2023, 2024, 2025, 2026].map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatBox label="Total Earning" color="text-emerald-400"
          value={`₹${(totalEarning / 100000).toFixed(2)}L`}
          sub={`${year} annual`} />
        <StatBox label="Total Trips" color="text-blue-400"
          value={totalTrips}
          sub="Completed trips" />
        <StatBox label="Total Load" color="text-orange-400"
          value={`${totalWeight.toFixed(0)}T`}
          sub="Tons transported" />
        <StatBox label="Avg Per Trip" color="text-purple-400"
          value={`₹${Math.round(avgPerTrip).toLocaleString('en-IN')}`}
          sub={`Best: ${bestMonth.month}`} />
      </div>

      {/* Monthly Earnings Bar Chart */}
      <div className="card">
        <div className="flex items-center gap-2 mb-5">
          <FiBarChart2 className="text-blue-400" size={18} />
          <h2 className="font-sans font-semibold text-white">Monthly Earnings — {year}</h2>
        </div>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={monthlyChart} barSize={26}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false}
              tickFormatter={v => `₹${(v / 1000).toFixed(0)}K`} />
            <Tooltip
              contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }}
              formatter={v => [`₹${v.toLocaleString('en-IN')}`, 'Earning']}
            />
            <Bar dataKey="earning" fill="#3b82f6" radius={[4, 4, 0, 0]}
              label={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Two col: Trips Line chart + Truck-wise pie */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Monthly Trips Line Chart */}
        <div className="card">
          <div className="flex items-center gap-2 mb-5">
            <FiTrendingUp className="text-emerald-400" size={18} />
            <h2 className="font-sans font-semibold text-white">Monthly Trips Count</h2>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={monthlyChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }} />
              <Line type="monotone" dataKey="trips" stroke="#10b981" strokeWidth={2.5} dot={{ fill: '#10b981', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Truck-wise Earning Pie */}
        <div className="card">
          <div className="flex items-center gap-2 mb-5">
            <FiPackage className="text-orange-400" size={18} />
            <h2 className="font-sans font-semibold text-white">Truck-wise Earnings (All Time)</h2>
          </div>
          {truckWise.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={truckWise} cx="50%" cy="50%" outerRadius={85}
                  dataKey="value" nameKey="name" label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                  labelLine={false}
                >
                  {truckWise.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }}
                  formatter={v => [`₹${v.toLocaleString('en-IN')}`, 'Earning']}
                />
                <Legend wrapperStyle={{ color: '#94a3b8', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-52 text-slate-600 text-sm">
              No earnings data yet
            </div>
          )}
        </div>
      </div>

      {/* Monthly Table */}
      <div className="card overflow-x-auto">
        <h2 className="font-sans font-semibold text-white mb-4">Monthly Breakdown — {year}</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-slate-500 border-b border-slate-700">
              <th className="text-left py-2 pr-4 font-medium">Month</th>
              <th className="text-right py-2 pr-4 font-medium">Trips</th>
              <th className="text-right py-2 pr-4 font-medium">Load (Tons)</th>
              <th className="text-right py-2 font-medium">Earning</th>
            </tr>
          </thead>
          <tbody>
            {monthlyChart.map(row => (
              <tr key={row.month} className={`border-b border-slate-800 hover:bg-slate-800/40 transition-colors
                ${row.earning === Math.max(...monthlyChart.map(m => m.earning)) && row.earning > 0 ? 'bg-blue-500/5' : ''}`}>
                <td className="py-2.5 pr-4 font-medium text-slate-300">{row.month}</td>
                <td className="py-2.5 pr-4 text-right text-slate-400">{row.trips || '—'}</td>
                <td className="py-2.5 pr-4 text-right text-slate-400">
                  {row.weight > 0 ? `${row.weight.toFixed(1)}T` : '—'}
                </td>
                <td className="py-2.5 text-right font-semibold">
                  {row.earning > 0
                    ? <span className="text-emerald-400">₹{row.earning.toLocaleString('en-IN')}</span>
                    : <span className="text-slate-700">—</span>
                  }
                </td>
              </tr>
            ))}
            <tr className="border-t-2 border-slate-600">
              <td className="py-3 pr-4 font-bold text-white">TOTAL</td>
              <td className="py-3 pr-4 text-right font-bold text-blue-400">{totalTrips}</td>
              <td className="py-3 pr-4 text-right font-bold text-orange-400">{totalWeight.toFixed(1)}T</td>
              <td className="py-3 text-right font-bold text-emerald-400">
                ₹{totalEarning.toLocaleString('en-IN')}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
