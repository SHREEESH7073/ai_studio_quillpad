import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Sparkles, Mail, Lock, User, ArrowRight, Loader2, KeyRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';

export const AuthView: React.FC = () => {
  const { login, register } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('alex@quillpad.app');
  const [password, setPassword] = useState('password123');
  const [isLoading, setIsLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMsg, setForgotMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    setGeneralError(null);
    setIsLoading(true);

    try {
      if (isLogin) {
        const res = await login({ email, password });
        if (!res.success) {
          if (res.fieldErrors) setFieldErrors(res.fieldErrors);
          if (res.message) setGeneralError(res.message);
        }
      } else {
        const res = await register({ name, email, password });
        if (!res.success) {
          if (res.fieldErrors) setFieldErrors(res.fieldErrors);
          if (res.message) setGeneralError(res.message);
        }
      }
    } catch (err: any) {
      setGeneralError(err?.message || 'Authentication error.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoFill = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('password123');
    setFieldErrors({});
    setGeneralError(null);
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail || !forgotEmail.includes('@')) {
      setForgotMsg('Please provide a valid email address.');
      return;
    }
    const res = await api.auth.forgotPassword(forgotEmail);
    setForgotMsg(res.message || 'Password reset link sent.');
  };

  return (
    <div className="min-h-screen w-full bg-[#0f141b] flex flex-col justify-between items-center px-4 py-8 relative overflow-hidden">
      {/* Subtle Background Glow Accent */}
      <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] rounded-full bg-[#a1ced6]/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-[#38bdf8]/5 blur-3xl pointer-events-none" />

      {/* Brand Header */}
      <div className="flex items-center gap-3 pt-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#a1ced6] to-[#4f7f89] text-[#0f141b] flex items-center justify-center font-bold text-xl shadow-lg">
          Q
        </div>
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Quillpad</h1>
          <p className="text-xs text-[#8b98a5]">Collaborative workspace & notes</p>
        </div>
      </div>

      {/* Centered Auth Card */}
      <div className="w-full max-w-md my-auto">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="bg-[#141b24] border border-[#232e3d] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6"
        >
          {/* Card Title & Mode Toggle */}
          <div className="space-y-2 text-center">
            <h2 className="text-xl font-bold text-white tracking-tight">
              {isLogin ? 'Sign in to your workspace' : 'Create your Quillpad account'}
            </h2>
            <p className="text-xs text-[#8b98a5]">
              {isLogin
                ? 'Welcome back! Enter your credentials to access your notes.'
                : 'Get started with infinite nested documents and instant block editing.'}
            </p>
          </div>

          {/* Tab Switcher */}
          <div className="flex p-1 bg-[#0f141b] rounded-xl border border-[#232e3d]">
            <button
              onClick={() => {
                setIsLogin(true);
                setFieldErrors({});
                setGeneralError(null);
              }}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                isLogin ? 'bg-[#1e2736] text-white shadow-sm' : 'text-[#8b98a5] hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setIsLogin(false);
                setFieldErrors({});
                setGeneralError(null);
              }}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                !isLogin ? 'bg-[#1e2736] text-white shadow-sm' : 'text-[#8b98a5] hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Global Alert */}
          {generalError && (
            <div className="p-3 bg-[#f87171]/10 border border-[#f87171]/20 rounded-xl text-xs text-[#f87171]">
              {generalError}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#bfc7d6]">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#5d6778]" />
                  <input
                    type="text"
                    placeholder="Alex Morgan"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={`w-full pl-9 pr-3 py-2 bg-[#0f141b] border rounded-xl text-sm text-white placeholder-[#5d6778] focus:outline-none ${
                      fieldErrors.name ? 'border-[#f87171]' : 'border-[#2d3848] focus:border-[#a1ced6]'
                    }`}
                  />
                </div>
                {fieldErrors.name && (
                  <p className="text-[11px] text-[#f87171]">{fieldErrors.name}</p>
                )}
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-xs font-medium text-[#bfc7d6]">Work Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#5d6778]" />
                <input
                  type="email"
                  placeholder="alex@quillpad.app"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full pl-9 pr-3 py-2 bg-[#0f141b] border rounded-xl text-sm text-white placeholder-[#5d6778] focus:outline-none ${
                    fieldErrors.email ? 'border-[#f87171]' : 'border-[#2d3848] focus:border-[#a1ced6]'
                  }`}
                />
              </div>
              {fieldErrors.email && (
                <p className="text-[11px] text-[#f87171]">{fieldErrors.email}</p>
              )}
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-medium text-[#bfc7d6]">Password</label>
                {isLogin && (
                  <button
                    type="button"
                    onClick={() => setIsForgotModalOpen(true)}
                    className="text-[11px] text-[#a1ced6] hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#5d6778]" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full pl-9 pr-3 py-2 bg-[#0f141b] border rounded-xl text-sm text-white placeholder-[#5d6778] focus:outline-none ${
                    fieldErrors.password ? 'border-[#f87171]' : 'border-[#2d3848] focus:border-[#a1ced6]'
                  }`}
                />
              </div>
              {fieldErrors.password && (
                <p className="text-[11px] text-[#f87171]">{fieldErrors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#a1ced6] hover:bg-[#b8e1e8] text-[#0f141b] text-sm font-bold rounded-xl transition-all shadow-md active:scale-98 disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>{isLogin ? 'Sign In to Workspace' : 'Get Started'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* 1-Click Demo Accounts */}
          <div className="pt-4 border-t border-[#232e3d] space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5d6778] text-center">
              Quick Test Credentials
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleDemoFill('alex@quillpad.app')}
                className="p-2 rounded-xl bg-[#0f141b] hover:bg-[#1a2332] border border-[#232e3d] text-left transition-colors"
              >
                <div className="font-medium text-white">Alex Morgan</div>
                <div className="text-[10px] text-[#5d6778]">Product Lead</div>
              </button>
              <button
                type="button"
                onClick={() => handleDemoFill('elena@quillpad.app')}
                className="p-2 rounded-xl bg-[#0f141b] hover:bg-[#1a2332] border border-[#232e3d] text-left transition-colors"
              >
                <div className="font-medium text-white">Elena Rostova</div>
                <div className="text-[10px] text-[#5d6778]">Staff Architect</div>
              </button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Forgot Password Modal */}
      {isForgotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[#141b24] border border-[#232e3d] rounded-2xl p-6 shadow-2xl space-y-4 text-[#bfc7d6]">
            <div className="flex items-center gap-2 text-white font-semibold text-sm">
              <KeyRound className="w-4 h-4 text-[#a1ced6]" />
              <span>Reset Password</span>
            </div>
            <p className="text-xs text-[#8b98a5]">
              Enter your account email and we'll dispatch a secure recovery link.
            </p>
            <form onSubmit={handleForgotSubmit} className="space-y-3">
              <input
                type="email"
                placeholder="you@company.com"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                className="w-full px-3 py-2 bg-[#0f141b] border border-[#2d3848] rounded-xl text-sm text-white focus:outline-none focus:border-[#a1ced6]"
              />
              {forgotMsg && <p className="text-xs text-[#a1ced6]">{forgotMsg}</p>}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsForgotModalOpen(false);
                    setForgotMsg(null);
                  }}
                  className="px-3 py-1.5 text-xs text-[#8b98a5] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#a1ced6] text-[#0f141b] text-xs font-semibold rounded-xl"
                >
                  Send Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mandatory Auth Footer */}
      <footer className="text-center text-xs text-[#5d6778] pb-2">
        Quillpad — built with React, TypeScript & MongoDB
      </footer>
    </div>
  );
};
