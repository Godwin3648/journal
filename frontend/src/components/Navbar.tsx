import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  History, 
  CalendarDays, 
  BarChart3, 
  PlusSquare, 
  User, 
  LogOut, 
  Menu, 
  X,
  TrendingUp
} from 'lucide-react';

const Navbar: React.FC = () => {
  const { user, logout, tradingMode, setTradingMode } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const navLinks = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'History', path: '/history', icon: History },
    { name: 'Calendar', path: '/calendar', icon: CalendarDays },
    { name: 'Analytics', path: '/analytics', icon: BarChart3 },
  ];

  const handleModeToggle = (mode: 'backtesting' | 'live') => {
    setTradingMode(mode);
  };

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="bg-surface border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Main Nav */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2 text-gold hover:text-gold-bright transition-colors">
              <TrendingUp className="h-6 w-6 text-gold-bright" />
              <span className="font-bold text-lg tracking-wider font-sans uppercase">
                Aura<span className="text-text-primary">Journal</span>
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.path);
                return (
                  <Link
                    key={link.name}
                    to={link.path}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      active 
                        ? 'text-gold-bright bg-gold/10' 
                        : 'text-text-secondary hover:text-white hover:bg-gray-800/50'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {link.name}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Center/Right: Backtesting / Live Mode Toggle */}
          <div className="flex items-center gap-4">
            {/* Mode Switcher */}
            <div className="bg-[#0B0C10] p-1 rounded-xl border border-gray-850 flex relative">
              <button
                onClick={() => handleModeToggle('backtesting')}
                className={`relative z-10 px-4 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
                  tradingMode === 'backtesting'
                    ? 'text-background'
                    : 'text-text-secondary hover:text-white'
                }`}
              >
                Backtest
              </button>
              <button
                onClick={() => handleModeToggle('live')}
                className={`relative z-10 px-4 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
                  tradingMode === 'live'
                    ? 'text-background'
                    : 'text-text-secondary hover:text-white'
                }`}
              >
                Live
              </button>
              
              {/* Highlight sliding background */}
              <div 
                className={`absolute top-1 bottom-1 rounded-lg bg-gold transition-all duration-300 ease-out`}
                style={{
                  left: tradingMode === 'backtesting' ? '4px' : 'calc(50% - 2px)',
                  width: 'calc(50% - 2px)'
                }}
              />
            </div>

            {/* Add Trade Button */}
            <Link
              to="/add-trade"
              className="btn-gold !py-1.5 !px-3 text-xs md:text-sm"
            >
              <PlusSquare className="h-4 w-4" />
              <span className="hidden sm:inline">Add Trade</span>
            </Link>

            {/* User Dropdown */}
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-1.5 p-1 rounded-full border border-gray-800 hover:border-gold/50 transition-colors focus:outline-none"
              >
                <div className="h-8 w-8 rounded-full bg-gold-dark/40 flex items-center justify-center text-gold font-bold">
                  {user?.username ? user.username.charAt(0).toUpperCase() : <User className="h-4 w-4" />}
                </div>
              </button>

              {userDropdownOpen && (
                <>
                  {/* Backdrop to close */}
                  <div 
                    className="fixed inset-0 z-10" 
                    onClick={() => setUserDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-48 rounded-xl bg-surface border border-gray-800 shadow-xl py-1 z-20 animate-fade-in">
                    <div className="px-4 py-2 border-b border-gray-800">
                      <p className="text-sm font-semibold text-white truncate">{user?.username}</p>
                      <p className="text-xs text-text-muted truncate">{user?.email}</p>
                    </div>
                    <Link
                      to="/settings"
                      className="flex items-center gap-2 px-4 py-2 text-sm text-text-secondary hover:text-white hover:bg-gray-800 transition-colors"
                      onClick={() => setUserDropdownOpen(false)}
                    >
                      <User className="h-4 w-4" />
                      Settings & Profile
                    </Link>
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        logout();
                        navigate('/login');
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-danger hover:text-white hover:bg-danger/20 transition-colors text-left"
                    >
                      <LogOut className="h-4 w-4" />
                      Log Out
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-text-secondary hover:text-white p-1 rounded-lg focus:outline-none"
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-800 bg-surface px-4 py-2 animate-fade-in">
          <div className="flex flex-col gap-1 py-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.path);
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-base font-medium transition-all ${
                    active 
                      ? 'text-gold-bright bg-gold/10' 
                      : 'text-text-secondary hover:text-white hover:bg-gray-800'
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Icon className="h-5 w-5" />
                  {link.name}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
