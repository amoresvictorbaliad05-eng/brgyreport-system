import React from 'react';
import { motion } from 'motion/react';
import { Shield, AlertTriangle, BarChart3, Users, ChevronRight, LogIn } from 'lucide-react';
import { auth } from '../lib/firebase';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

export const LandingPage: React.FC = () => {
  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Login failed', error);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="px-6 py-4 flex items-center justify-between sticky top-0 bg-white/80 backdrop-blur-md z-50 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-2 rounded-lg text-white">
            <Shield className="w-6 h-6" />
          </div>
          <span className="font-bold text-xl tracking-tight">BarangaySafe</span>
        </div>
        <button 
          onClick={handleLogin}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-full font-medium transition-all shadow-lg shadow-blue-500/20 active:scale-95"
        >
          <LogIn className="w-4 h-4" />
          Resident Login
        </button>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="relative px-6 pt-20 pb-32 overflow-hidden">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold mb-6">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600"></span>
                </span>
                Active Community Safety
              </div>
              <h1 className="text-5xl lg:text-7xl font-bold tracking-tight text-gray-900 mb-6 leading-[1.1]">
                Empowering <span className="text-blue-600">Secure</span> Neighborhoods.
              </h1>
              <p className="text-xl text-gray-600 mb-10 leading-relaxed max-w-lg">
                Report incidents in real-time, track resolution status, and help our Barangay officials build a safer community for everyone.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={handleLogin}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-all shadow-xl shadow-blue-500/30 hover:-translate-y-1"
                >
                  Report an Incident
                  <ChevronRight className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-4 px-6 py-4 rounded-2xl border border-gray-200 bg-white shadow-sm">
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="w-8 h-8 rounded-full bg-gray-200 border-2 border-white overflow-hidden shadow-sm">
                        <img src={`https://i.pravatar.cc/100?u=${i}`} alt="User" />
                      </div>
                    ))}
                  </div>
                  <span className="text-sm font-medium text-gray-600">500+ Active Residents</span>
                </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="absolute inset-0 bg-blue-600/10 blur-3xl rounded-full"></div>
              <div className="relative bg-white p-6 rounded-[2.5rem] shadow-2xl border border-gray-100">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-lg">Live Activity</span>
                    <span className="text-xs text-gray-400">Past 24 Hours</span>
                  </div>
                  {[
                    { type: 'Resolved', label: 'Utility Outage', time: '2m ago', color: 'bg-emerald-500' },
                    { type: 'Pending', label: 'Traffic Incident', time: '15m ago', color: 'bg-amber-500' },
                    { type: 'Investigating', label: 'Unauthorized Disposal', time: '1h ago', color: 'bg-blue-500' },
                  ].map((item, id) => (
                    <div key={id} className="flex items-center gap-4 p-4 rounded-2xl bg-gray-50 border border-gray-100">
                      <div className={`w-3 h-3 rounded-full ${item.color} animate-pulse`}></div>
                      <div className="flex-1">
                        <p className="font-bold text-sm">{item.label}</p>
                        <p className="text-xs text-gray-500">{item.type} • {item.time}</p>
                      </div>
                      <Shield className="w-4 h-4 text-gray-300" />
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features */}
        <section className="py-24 px-6 bg-gray-50">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold mb-4">How We Keep You Safe</h2>
              <p className="text-gray-600">Streamlined incident management for a smarter Barangay.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { icon: AlertTriangle, title: 'Easy Reporting', desc: 'Submit incident reports in seconds with location tagging and photos.', color: 'text-rose-600', bg: 'bg-rose-50' },
                { icon: BarChart3, title: 'Real-time Analytics', desc: 'Barangay officials get a clear overview of incident trends and hotspots.', color: 'text-blue-600', bg: 'bg-blue-50' },
                { icon: Users, title: 'Community Action', desc: 'Coordinated response efforts that ensure transparency and accountability.', color: 'text-emerald-600', bg: 'bg-emerald-50' },
              ].map((feat, id) => (
                <div key={id} className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                  <div className={`${feat.bg} ${feat.color} w-14 h-14 flex items-center justify-center rounded-2xl mb-6`}>
                    <feat.icon className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{feat.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{feat.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="py-12 border-t border-gray-100 bg-white px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-600" />
            <span className="font-bold text-gray-900">BarangaySafe</span>
            <span>© 2024. All Rights Reserved.</span>
          </div>
          <div className="flex gap-8">
            <a href="#" className="hover:text-blue-600">Privacy Policy</a>
            <a href="#" className="hover:text-blue-600">Terms of Use</a>
            <a href="#" className="hover:text-blue-600">Help Center</a>
          </div>
        </div>
      </footer>
    </div>
  );
};
