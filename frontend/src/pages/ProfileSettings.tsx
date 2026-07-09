import React, { useState } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';
import { User, Settings, Lock, ShieldCheck, CheckCircle2, AlertTriangle, Percent } from 'lucide-react';

const ProfileSettings: React.FC = () => {
  const { user, updateUserLocal } = useAuth();
  
  // Profile state
  const [username, setUsername] = useState(user?.username || '');
  const [email, setEmail] = useState(user?.email || '');
  const [riskTolerance, setRiskTolerance] = useState(user?.riskTolerance || 1.0);
  const [defaultMode, setDefaultMode] = useState<'backtesting' | 'live'>(user?.defaultMode || 'backtesting');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);

  // Security state
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [securitySuccess, setSecuritySuccess] = useState('');
  const [securityError, setSecurityError] = useState('');
  const [securityLoading, setSecurityLoading] = useState(false);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');

    if (!username || !email) {
      setProfileError('Username and email are required');
      return;
    }

    setProfileLoading(true);
    try {
      const response = await authService.updateProfile({
        username,
        email,
        riskTolerance,
        defaultMode
      });
      setProfileSuccess(response.data.message);
      updateUserLocal({
        username,
        email,
        riskTolerance,
        defaultMode
      });
    } catch (err: any) {
      console.error('Profile update failed:', err);
      setProfileError(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setProfileLoading(false);
    }
  };

  const handleSecuritySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecurityError('');
    setSecuritySuccess('');

    if (!password || !confirmPassword) {
      setSecurityError('Please enter both password fields');
      return;
    }

    if (password !== confirmPassword) {
      setSecurityError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setSecurityError('Password must be at least 6 characters');
      return;
    }

    setSecurityLoading(true);
    try {
      const response = await authService.updateProfile({ password });
      setSecuritySuccess(response.data.message);
      setPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      console.error('Password change failed:', err);
      setSecurityError(err.response?.data?.error || 'Failed to update password');
    } finally {
      setSecurityLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Settings className="h-8 w-8 text-gold-bright" />
            Account Settings
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            Manage your profile details, default risk parameters, and security credentials.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Menu / Info Panel */}
          <div className="md:col-span-1 space-y-4">
            <div className="card-premium text-center">
              <div className="h-20 w-20 rounded-full bg-gold-dark/30 border border-gold/30 flex items-center justify-center text-gold text-3xl font-bold mx-auto mb-4 shadow-gold">
                {user?.username ? user.username.charAt(0).toUpperCase() : '?'}
              </div>
              <h2 className="text-xl font-bold text-white truncate">{user?.username}</h2>
              <p className="text-xs text-text-muted mt-1 truncate">{user?.email}</p>
              
              <div className="mt-6 pt-6 border-t border-gray-800 text-left space-y-3">
                <div>
                  <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Default Mode</span>
                  <span className="text-sm text-white font-medium capitalize">{user?.defaultMode}</span>
                </div>
                <div>
                  <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider block">Risk Tolerance</span>
                  <span className="text-sm text-white font-medium">{user?.riskTolerance}% per trade</span>
                </div>
              </div>
            </div>
          </div>

          {/* Forms Panel */}
          <div className="md:col-span-2 space-y-8">
            {/* Profile form */}
            <div className="card-premium">
              <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2 border-b border-gray-850 pb-3">
                <User className="h-5 w-5 text-gold" />
                Profile Information
              </h3>

              {profileSuccess && (
                <div className="mb-6 p-4 rounded-lg bg-success/10 border border-success/30 text-success-light text-sm flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{profileSuccess}</span>
                </div>
              )}

              {profileError && (
                <div className="mb-6 p-4 rounded-lg bg-danger/10 border border-danger/30 text-danger-light text-sm flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>{profileError}</span>
                </div>
              )}

              <form onSubmit={handleProfileSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label-premium" htmlFor="username">
                      Username
                    </label>
                    <input
                      id="username"
                      type="text"
                      className="input-premium"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      disabled={profileLoading}
                      required
                    />
                  </div>

                  <div>
                    <label className="label-premium" htmlFor="email">
                      Email Address
                    </label>
                    <input
                      id="email"
                      type="email"
                      className="input-premium"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={profileLoading}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="label-premium" htmlFor="riskTolerance">
                      Default Risk per Trade (%)
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted">
                        <Percent className="h-4 w-4" />
                      </span>
                      <input
                        id="riskTolerance"
                        type="number"
                        step="0.1"
                        min="0.1"
                        max="10"
                        className="input-premium pl-9"
                        value={riskTolerance}
                        onChange={(e) => setRiskTolerance(parseFloat(e.target.value))}
                        disabled={profileLoading}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="label-premium" htmlFor="defaultMode">
                      Default Trading Mode
                    </label>
                    <select
                      id="defaultMode"
                      className="input-premium bg-surface appearance-none"
                      value={defaultMode}
                      onChange={(e) => setDefaultMode(e.target.value as 'backtesting' | 'live')}
                      disabled={profileLoading}
                    >
                      <option value="backtesting">Backtesting</option>
                      <option value="live">Live Trading</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn-gold px-6 py-2.5 mt-4"
                  disabled={profileLoading}
                >
                  {profileLoading ? 'Saving...' : 'Save Profile Settings'}
                </button>
              </form>
            </div>

            {/* Security form */}
            <div className="card-premium">
              <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2 border-b border-gray-850 pb-3">
                <Lock className="h-5 w-5 text-gold" />
                Change Password
              </h3>

              {securitySuccess && (
                <div className="mb-6 p-4 rounded-lg bg-success/10 border border-success/30 text-success-light text-sm flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{securitySuccess}</span>
                </div>
              )}

              {securityError && (
                <div className="mb-6 p-4 rounded-lg bg-danger/10 border border-danger/30 text-danger-light text-sm flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>{securityError}</span>
                </div>
              )}

              <form onSubmit={handleSecuritySubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label-premium" htmlFor="newPassword">
                      New Password
                    </label>
                    <input
                      id="newPassword"
                      type="password"
                      className="input-premium"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={securityLoading}
                      required
                    />
                  </div>

                  <div>
                    <label className="label-premium" htmlFor="confirmPassword">
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted">
                        <ShieldCheck className="h-4 w-4" />
                      </span>
                      <input
                        id="confirmPassword"
                        type="password"
                        className="input-premium pl-9"
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        disabled={securityLoading}
                        required
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn-gold px-6 py-2.5 mt-4"
                  disabled={securityLoading}
                >
                  {securityLoading ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ProfileSettings;
