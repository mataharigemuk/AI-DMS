import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { FileText, Eye, EyeOff, Zap, Shield, Brain, ArrowRight } from 'lucide-react';
import useStore from '../store/useStore';
import clsx from 'clsx';

export default function LoginPage() {
  const { currentUser, users, setCurrentUser, settings } = useStore();
  const [email, setEmail] = useState('admin@company.com');
  const [password, setPassword] = useState('password');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (currentUser) return <Navigate to="/" replace />;

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    await new Promise(r => setTimeout(r, 800));
    const user = users.find(u => u.email === email && u.active);
    if (user) {
      setCurrentUser(user);
    } else {
      setError('Invalid credentials. Please try again.');
    }
    setLoading(false);
  };

  const handleGoogleSSO = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    setCurrentUser(users[0]);
    setLoading(false);
  };

  const quickLogins = [
    { label: 'Master Admin', email: 'admin@company.com' },
    { label: 'User Admin', email: 'useradmin@company.com' },
    { label: 'Manager', email: 'john.manager@company.com' },
    { label: 'Staff', email: 'alice.wong@company.com' },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-indigo-950 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      {/* Animated background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute top-1/3 -right-40 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
        <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }} />
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(1px 1px at 25% 25%, rgba(255,255,255,0.04) 0%, transparent 100%), radial-gradient(1px 1px at 75% 75%, rgba(255,255,255,0.04) 0%, transparent 100%)' }} />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo & branding */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 mb-4 shadow-xl">
            {settings.appIcon ? (
              <img src={settings.appIcon} alt="logo" className="w-10 h-10 object-contain rounded-lg" />
            ) : (
              <FileText size={32} className="text-white" />
            )}
          </div>
          <h1 className="text-3xl font-bold text-white mb-1">{settings.appName}</h1>
          <p className="text-white/60 text-sm">Enterprise Document Intelligence Platform</p>
        </div>

        {/* Main card */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl shadow-2xl p-8">
          <h2 className="text-xl font-semibold text-white mb-6">Welcome back</h2>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/20 border border-red-500/30 text-red-300 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Email address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all backdrop-blur-sm"
                placeholder="you@company.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full px-4 py-3 pr-12 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all backdrop-blur-sm"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white/80 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition-all duration-150 shadow-lg hover:shadow-indigo-500/30 flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                <>Sign in <ArrowRight size={16} /></>
              )}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="flex-1 h-px bg-white/20" />
            <span className="text-white/40 text-xs">or continue with</span>
            <div className="flex-1 h-px bg-white/20" />
          </div>

          <button
            onClick={handleGoogleSSO}
            disabled={loading}
            className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-medium text-sm transition-all duration-150 flex items-center justify-center gap-3 disabled:opacity-60"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Sign in with Google SSO
          </button>

          {/* Quick login shortcuts */}
          <div className="mt-6">
            <p className="text-white/40 text-xs text-center mb-3">Quick login (Demo)</p>
            <div className="grid grid-cols-2 gap-2">
              {quickLogins.map(({ label, email: qEmail }) => (
                <button
                  key={qEmail}
                  onClick={() => setEmail(qEmail)}
                  className={clsx(
                    'px-3 py-2 rounded-lg text-xs font-medium transition-all border',
                    email === qEmail
                      ? 'bg-indigo-500/30 border-indigo-400/50 text-indigo-300'
                      : 'bg-white/5 border-white/10 text-white/50 hover:bg-white/10 hover:text-white/70'
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Feature highlights */}
        <div className="mt-8 grid grid-cols-3 gap-4">
          {[
            { icon: Brain, label: 'AI-Powered', desc: 'Smart document analysis' },
            { icon: Shield, label: 'Enterprise', desc: 'Role-based access control' },
            { icon: Zap, label: 'Automated', desc: 'Intelligent workflows' },
          ].map(({ icon: Icon, label, desc }) => (
            <div key={label} className="text-center">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white/10 border border-white/10 mb-2">
                <Icon size={18} className="text-white/70" />
              </div>
              <p className="text-white/70 text-xs font-medium">{label}</p>
              <p className="text-white/40 text-xs">{desc}</p>
            </div>
          ))}
        </div>

        <p className="text-center text-white/30 text-xs mt-6">
          {settings.companyName} &copy; {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
}
