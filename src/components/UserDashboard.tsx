import React, { useState, useEffect } from 'react';
import { collection, query, where, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, X, AlertCircle, Clock, CheckCircle2, Navigation, FileText, Send, LogOut, Shield } from 'lucide-react';
import { format } from 'date-fns';
import { signOut } from 'firebase/auth';

const INCIDENT_TYPES = ['Fire', 'Medical', 'Crime', 'Traffic', 'Utility', 'Other'] as const;

export const UserDashboard: React.FC = () => {
  const { user, profile } = useAuth();
  const [reports, setReports] = useState<any[]>([]);
  const [isReporting, setIsReporting] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Form State
  const [type, setType] = useState<typeof INCIDENT_TYPES[number]>('Other');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'reports'),
      where('reporterId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setReports(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    try {
      await addDoc(collection(db, 'reports'), {
        type,
        description,
        location: { address },
        reporterId: user.uid,
        reporterName: profile?.displayName || user.displayName,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setIsReporting(false);
      resetForm();
    } catch (error) {
      console.error('Failed to submit report', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setType('Other');
    setDescription('');
    setAddress('');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-amber-600 bg-amber-50';
      case 'investigating': return 'text-blue-600 bg-blue-50';
      case 'resolved': return 'text-emerald-600 bg-emerald-50';
      case 'rejected': return 'text-rose-600 bg-rose-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <Shield className="w-6 h-6 text-blue-600" />
          <span className="font-bold text-lg hidden sm:block">BarangaySafe</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-gray-600">Hello, {profile?.displayName}</span>
          <button onClick={() => signOut(auth)} className="text-gray-400 hover:text-rose-600 transition-colors">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="flex-1 p-6 max-w-4xl mx-auto w-full">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Your Reports</h1>
            <p className="text-gray-500 text-sm">Monitor the status of your submitted incidents.</p>
          </div>
          <button 
            onClick={() => setIsReporting(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-blue-500/20 active:scale-95 transition-all text-sm"
          >
            <Plus className="w-4 h-4" />
            New Report
          </button>
        </div>

        <div className="space-y-4">
          {reports.length === 0 ? (
            <div className="bg-white border-2 border-dashed border-gray-200 rounded-[2rem] p-12 text-center">
              <div className="bg-gray-50 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-gray-300" />
              </div>
              <p className="text-gray-500 font-medium">No reports yet. Stay safe!</p>
            </div>
          ) : (
            reports.map((report) => (
              <motion.div 
                layout
                key={report.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${getStatusColor(report.status)}`}>
                      {report.status}
                    </span>
                    <span className="text-xs text-gray-400">
                      {report.createdAt?.toDate ? format(report.createdAt.toDate(), 'PPp') : 'Just now'}
                    </span>
                  </div>
                  <h3 className="font-bold text-gray-900 flex items-center gap-2">
                    {report.type} Incident
                  </h3>
                  <p className="text-gray-600 text-sm mt-1 line-clamp-2">{report.description}</p>
                  {report.location?.address && (
                    <div className="flex items-center gap-1.5 mt-3 text-gray-400 text-xs">
                      <Navigation className="w-3 h-3" />
                      {report.location.address}
                    </div>
                  )}
                </div>
                {report.adminNotes && (
                  <div className="md:w-64 bg-blue-50/50 p-4 rounded-xl border border-blue-100/50">
                    <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-1">Official Response</p>
                    <p className="text-xs text-blue-800 italic">{report.adminNotes}</p>
                  </div>
                )}
              </motion.div>
            ))
          )}
        </div>
      </main>

      {/* Reporting Modal */}
      <AnimatePresence>
        {isReporting && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsReporting(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-xl font-bold">Report Incident</h2>
                <button 
                  onClick={() => setIsReporting(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">Incident Type</label>
                  <div className="grid grid-cols-3 gap-2">
                    {INCIDENT_TYPES.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setType(t)}
                        className={`py-3 px-2 rounded-xl text-xs font-bold transition-all border ${
                          type === t 
                            ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/20' 
                            : 'bg-white border-gray-100 text-gray-500 hover:border-blue-200'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">What happened?</label>
                  <textarea
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm focus:ring-2 focus:ring-blue-600 transition-all h-32"
                    placeholder="Describe the incident details..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">Location</label>
                  <div className="relative">
                    <Navigation className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      required
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full bg-gray-50 border-none rounded-2xl pl-12 pr-4 py-4 text-sm focus:ring-2 focus:ring-blue-600 transition-all"
                      placeholder="Street name, landmark..."
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-bold text-lg shadow-xl shadow-blue-500/30 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <Clock className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      Submit Report
                      <Send className="w-5 h-5" />
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
