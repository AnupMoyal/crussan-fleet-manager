import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  FiGrid, FiTruck, FiClipboard, FiBarChart2, FiTag, FiX
} from 'react-icons/fi';

const navItems = [
  { path: '/', label: 'Dashboard', icon: FiGrid },
  { path: '/trucks', label: 'My Trucks', icon: FiTruck },
  { path: '/trips', label: 'Trips & Challans', icon: FiClipboard },
  { path: '/reports', label: 'Reports', icon: FiBarChart2 },
  { path: '/sale', label: 'Sell Truck', icon: FiTag },
];

export default function Sidebar({ onClose }) {
  const location = useLocation();

  return (
    <div className="w-64 h-full bg-slate-900 border-r border-slate-700/50 flex flex-col">
      {/* Logo */}
      <div className="p-5 border-b border-slate-700/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center text-lg">
            🚛
          </div>
          <div>
            <div className="font-display text-2xl text-white tracking-widest leading-none">CRUSSAN</div>
            <div className="text-xs text-slate-500 font-body">Fleet Manager</div>
          </div>
        </div>
        <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-white">
          <FiX size={20} />
        </button>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ path, label, icon: Icon }) => {
          const isActive = location.pathname === path;
          return (
            <NavLink
              key={path}
              to={path}
              onClick={onClose}
              className={`
                flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 font-sans font-semibold text-sm
                ${isActive
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }
              `}
            >
              <Icon size={18} />
              {label}
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 bg-white rounded-full" />
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-700/50">
        <div className="text-xs text-slate-600 text-center font-body">
          Crussan Fleet Manager v1.0
        </div>
      </div>
    </div>
  );
}
