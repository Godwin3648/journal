import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';
import { UserPlus, User, Mail, Key, ShieldCheck, AlertTriangle, TrendingUp } from 'lucide-react';

const Register: React.FC = () => {
  const { registerUser } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [riskTolerance, setRiskTolerance] = useState(1.0);
  const [defaultMode, setDefaultMode] = useState<'backtesting' | 'live'>('backtesting');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username || !email || !password || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const response = await authService.register({
        username,
        email,
        password,
        defaultMode,
        riskTolerance,
      });
      const { token, user } = response.data;
      registerUser(token, user);
      navigate('/');
    } catch (err: any) {
      console.error('Registration failed:', err);
      setError(
        err.response?.data?.error || 
        'Registration failed. Please check your inputs.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Background radial gradient glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gold/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Main card */}
      <div className="w-full max-w-lg glass-gold rounded-2xl p-8 shadow-2xl relative z-10 border border-gold/15 animate-fade-in">
        <div className="text-center mb-8">
          <div className="inline-flex p-3 rounded-full bg-gold/10 text-gold-bright mb-3">
            <TrendingUp className="h-8 w-8" />
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Create Account</h2>
          <p className="mt-2 text-sm text-text-secondary">
            Join thousands of disciplined gold and forex traders
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-danger/10 border border-danger/30 text-danger-light text-sm flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label-premium" htmlFor="username">
                Username
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted">
                  <User className="h-4 w-4" />
                </span>
                <input
                  id="username"
                  type="text"
                  className="input-premium pl-10"
                  placeholder="fx_master"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={loading}
                  required
                />
              </div>
            </div>

            <div>
              <label className="label-premium" htmlFor="email">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted">
                  <Mail className="h-4 w-4" />
                </span>
                <input
                  id="email"
                  type="email"
                  className="input-premium pl-10"
                  placeholder="gold@trader.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  required
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label-premium" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted">
                  <Key className="h-4 w-4" />
                </span>
                <input
                  id="password"
                  type="password"
                  className="input-premium pl-10"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  required
                />
              </div>
            </div>

            <div>
              <label className="label-premium" htmlFor="confirmPassword">
                Confirm Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <input
                  id="confirmPassword"
                  type="password"
                  className="input-premium pl-10"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading}
                  required
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-gray-900 pt-4 mt-2">
            <div>
              <label className="label-premium" htmlFor="riskTolerance">
                Default Risk per Trade (%)
              </label>
              <input
                id="riskTolerance"
                type="number"
                step="0.1"
                min="0.1"
                max="10"
                className="input-premium"
                value={riskTolerance}
                onChange={(e) => setRiskTolerance(parseFloat(e.target.value))}
                disabled={loading}
                required
              />
            </div>

            <div>
              <label className="label-premium" htmlFor="defaultMode">
                Default Trading Mode
              </label>
              <select
                id="defaultMode"
                className="input-premium appearance-none bg-surface"
                value={defaultMode}
                onChange={(e) => setDefaultMode(e.target.value as 'backtesting' | 'live')}
                disabled={loading}
              >
                <option value="backtesting">Backtesting</option>
                <option value="live">Live Trading</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full btn-gold mt-6 py-3"
            disabled={loading}
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-background border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <UserPlus className="h-5 w-5" />
                Create Account
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-text-secondary">
          Already have an account?{' '}
          <Link 
            to="/login" 
            className="text-gold font-medium hover:text-gold-bright transition-colors"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
