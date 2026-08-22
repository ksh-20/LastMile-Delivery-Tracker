import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Truck, Package, LayoutDashboard, MapPin, 
  Settings, Navigation, LogOut, User, 
  ChevronDown, BookOpen, Layers, Shield, Sparkles 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, quickDemoLogin, isAdmin, isAgent, isCustomer, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const handleRoleSwitch = async (role) => {
    setSwitcherOpen(false);
    await quickDemoLogin(role);
    if (role === 'admin') navigate('/admin');
    else if (role === 'agent') navigate('/agent');
    else navigate('/customer');
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Logo & Brand */}
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-brand-500/25 group-hover:scale-105 transition">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-lg text-white tracking-tight flex items-center gap-1">
                LastMile <span className="text-brand-400 font-medium">Express</span>
              </span>
              <span className="text-[10px] block text-slate-400 font-mono -mt-1">Logistics & Tracking Platform</span>
            </div>
          </Link>

          {/* Navigation Links based on Role */}
          <nav className="hidden md:flex items-center gap-1.5 ml-4">
            {isAuthenticated && (
              <>
                {/* Admin Links */}
                {isAdmin && (
                  <>
                    <Link
                      to="/admin"
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                        isActive('/admin') ? 'bg-brand-500/20 text-brand-400 border border-brand-500/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                      }`}
                    >
                      <LayoutDashboard className="w-3.5 h-3.5" />
                      <span>KPI Dashboard</span>
                    </Link>
                    <Link
                      to="/admin/orders"
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                        isActive('/admin/orders') ? 'bg-brand-500/20 text-brand-400 border border-brand-500/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                      }`}
                    >
                      <Package className="w-3.5 h-3.5" />
                      <span>Orders & Dispatch</span>
                    </Link>
                    <Link
                      to="/admin/zones"
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                        isActive('/admin/zones') ? 'bg-brand-500/20 text-brand-400 border border-brand-500/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                      }`}
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Zones & Areas</span>
                    </Link>
                    <Link
                      to="/admin/rate-cards"
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                        isActive('/admin/rate-cards') ? 'bg-brand-500/20 text-brand-400 border border-brand-500/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>Tariff Cards</span>
                    </Link>
                    <Link
                      to="/admin/map"
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                        isActive('/admin/map') ? 'bg-brand-500/20 text-brand-400 border border-brand-500/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                      }`}
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Live Fleet Map</span>
                    </Link>
                  </>
                )}

                {/* Agent Links */}
                {isAgent && (
                  <Link
                    to="/agent"
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                      isActive('/agent') ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                    }`}
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Agent GPS Portal</span>
                  </Link>
                )}

                {/* Customer Links */}
                {isCustomer && (
                  <>
                    <Link
                      to="/customer"
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                        isActive('/customer') ? 'bg-brand-500/20 text-brand-400 border border-brand-500/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                      }`}
                    >
                      <LayoutDashboard className="w-3.5 h-3.5" />
                      <span>My Overview</span>
                    </Link>
                    <Link
                      to="/book"
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                        isActive('/book') ? 'bg-brand-500/20 text-brand-400 border border-brand-500/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                      }`}
                    >
                      <Package className="w-3.5 h-3.5" />
                      <span>Book Shipment</span>
                    </Link>
                  </>
                )}
              </>
            )}

            {/* Public Track Link */}
            <Link
              to="/track"
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                isActive('/track') ? 'bg-brand-500/20 text-brand-400 border border-brand-500/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Track AWB</span>
            </Link>

            {/* System Design Doc Link */}
            <Link
              to="/system-design"
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                isActive('/system-design') ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>System Design (800w)</span>
            </Link>
          </nav>
        </div>

        {/* Right Section: Persona Switcher & User Account */}
        <div className="flex items-center gap-3">
          
          {/* Quick Demo Persona Switcher Dropdown (Evaluation Helper) */}
          <div className="relative">
            <button
              onClick={() => setSwitcherOpen(!switcherOpen)}
              className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700/80 hover:border-brand-500/50 text-slate-300 hover:text-white text-xs font-medium flex items-center gap-1.5 shadow-sm transition"
              title="Quick Persona Switcher for Evaluation"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Role Switcher</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {switcherOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-2 z-50 animate-fadeIn">
                <div className="px-2.5 py-1.5 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  1-Click Role Switcher
                </div>
                <button
                  onClick={() => handleRoleSwitch('admin')}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs flex items-center gap-2 hover:bg-slate-800 text-slate-200 hover:text-white transition"
                >
                  <Shield className="w-4 h-4 text-purple-400" />
                  <div>
                    <p className="font-bold">System Admin</p>
                    <p className="text-[10px] text-slate-400">Full control & dispatch</p>
                  </div>
                </button>
                <button
                  onClick={() => handleRoleSwitch('agent')}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs flex items-center gap-2 hover:bg-slate-800 text-slate-200 hover:text-white transition"
                >
                  <Navigation className="w-4 h-4 text-amber-400" />
                  <div>
                    <p className="font-bold">Agent Rahul</p>
                    <p className="text-[10px] text-slate-400">GPS & order delivery portal</p>
                  </div>
                </button>
                <button
                  onClick={() => handleRoleSwitch('customer')}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs flex items-center gap-2 hover:bg-slate-800 text-slate-200 hover:text-white transition"
                >
                  <User className="w-4 h-4 text-brand-400" />
                  <div>
                    <p className="font-bold">Customer Aditi</p>
                    <p className="text-[10px] text-slate-400">Booking & live tracking</p>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* User Status / Login */}
          {isAuthenticated ? (
            <div className="flex items-center gap-2.5">
              <div className="hidden sm:block text-right">
                <p className="text-xs font-bold text-white leading-tight">{user?.name}</p>
                <span className="text-[10px] uppercase tracking-wider font-semibold text-brand-400">
                  {user?.role}
                </span>
              </div>
              <button
                onClick={logout}
                title="Log Out"
                className="p-2 rounded-xl bg-slate-900 border border-slate-700/80 text-slate-400 hover:text-rose-400 hover:border-rose-500/30 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 py-1.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold shadow-lg shadow-brand-500/20 transition"
              >
                Sign In
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
