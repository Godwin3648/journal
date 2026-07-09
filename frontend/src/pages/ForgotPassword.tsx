import React, { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import { KeyRound, Mail, AlertTriangle, CheckCircle, ArrowLeft, TrendingUp } from 'lucide-react';

const ForgotPassword: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  // Forgot password states
  const [email, setEmail] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [simulatedLink, setSimulatedLink] = useState('');

  // Reset password states
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetSuccess, setResetSuccess] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError('');
    setForgotSuccess('');
    setSimulatedLink('');

    if (!email) {
      setForgotError('Please enter your email');
      return;
    }

    setForgotLoading(true);
    try {
      const response = await authService.forgotPassword(email);
      setForgotSuccess(response.data.message);
      if (response.data.resetToken) {
        setSimulatedLink(response.data.resetLink || `http://localhost:5173/forgot-password?token=${response.data.resetToken}`);
      }
    } catch (err: any) {
      console.error('Forgot password error:', err);
      setForgotError(err.response?.data?.error || 'Failed to submit request');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError('');
    setResetSuccess('');

    if (!newPassword || !confirmPassword) {
      setResetError('Please fill in all fields');
      return;
    }

    if (newPassword !== confirmPassword) {
      setResetError('Passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      setResetError('Password must be at least 6 characters');
      return;
    }

    setResetLoading(true);
    try {
      const response = await authService.resetPassword({ token, newPassword });
      setResetSuccess(response.data.message);
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err: any) {
      console.error('Reset password error:', err);
      setResetError(err.response?.data?.error || 'Failed to reset password');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gold/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md glass-gold rounded-2xl p-8 shadow-2xl relative z-10 border border-gold/15 animate-fade-in">
        <div className="text-center mb-8">
          <div className="inline-flex p-3 rounded-full bg-gold/10 text-gold-bright mb-3">
            <TrendingUp className="h-8 w-8" />
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            {token ? 'Reset Password' : 'Forgot Password'}
          </h2>
          <p className="mt-2 text-sm text-text-secondary">
            {token 
              ? 'Enter your new secure password below' 
              : 'Enter your email to receive a password recovery link'
            }
          </p>
        </div>

        {/* ---------------- RESET PASSWORD FORM ---------------- */}
        {token ? (
          <div>
            {resetSuccess ? (
              <div className="text-center py-6 space-y-3">
                <CheckCircle className="h-14 w-14 text-success mx-auto" />
                <h3 className="text-xl font-bold text-white">Password Reset!</h3>
                <p className="text-sm text-text-secondary">{resetSuccess}</p>
                <p className="text-xs text-text-muted">Redirecting you to login...</p>
              </div>
            ) : (
              <form onSubmit={handleResetSubmit} className="space-y-4">
                {resetError && (
                  <div className="p-4 rounded-lg bg-danger/10 border border-danger/30 text-danger-light text-sm flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>{resetError}</span>
                  </div>
                )}

                <div>
                  <label className="label-premium" htmlFor="newPassword">
                    New Password
                  </label>
                  <input
                    id="newPassword"
                    type="password"
                    className="input-premium"
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    disabled={resetLoading}
                    required
                  />
                </div>

                <div>
                  <label className="label-premium" htmlFor="confirmPassword">
                    Confirm New Password
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    className="input-premium"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={resetLoading}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full btn-gold mt-6 py-3"
                  disabled={resetLoading}
                >
                  {resetLoading ? (
                    <div className="w-5 h-5 border-2 border-background border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    'Reset Password'
                  )}
                </button>
              </form>
            )}
          </div>
        ) : (
          /* ---------------- FORGOT PASSWORD FORM ---------------- */
          <div>
            {forgotSuccess ? (
              <div className="space-y-6">
                <div className="p-4 rounded-lg bg-success/10 border border-success/30 text-success-light text-sm flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 shrink-0" />
                  <span>Request submitted successfully!</span>
                </div>

                <p className="text-sm text-text-secondary leading-relaxed">
                  {forgotSuccess}
                </p>

                {simulatedLink && (
                  <div className="p-4 rounded-xl bg-surface border border-gold/20 space-y-2 mt-4">
                    <p className="text-xs font-semibold text-gold uppercase tracking-wider">
                      Developer Testing Box:
                    </p>
                    <p className="text-xs text-text-secondary">
                      Since no mail server is connected locally, use this generated recovery link:
                    </p>
                    <a 
                      href={simulatedLink} 
                      className="block text-xs font-mono text-gold-bright underline break-all bg-background p-2.5 rounded-lg border border-gray-900"
                    >
                      {simulatedLink}
                    </a>
                    <p className="text-[10px] text-text-muted">
                      Click the link above to test the password reset form screen.
                    </p>
                  </div>
                )}

                <Link
                  to="/login"
                  className="w-full btn-outline mt-6 justify-center"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Login
                </Link>
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit} className="space-y-4">
                {forgotError && (
                  <div className="p-4 rounded-lg bg-danger/10 border border-danger/30 text-danger-light text-sm flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>{forgotError}</span>
                  </div>
                )}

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
                      placeholder="trader@aurajournal.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={forgotLoading}
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full btn-gold mt-6 py-3"
                  disabled={forgotLoading}
                >
                  {forgotLoading ? (
                    <div className="w-5 h-5 border-2 border-background border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <KeyRound className="h-5 w-5" />
                      Send Reset Instructions
                    </>
                  )}
                </button>

                <Link
                  to="/login"
                  className="w-full btn-outline mt-2 justify-center"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Login
                </Link>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
