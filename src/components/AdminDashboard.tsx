import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, LogOut, CheckCircle2, XCircle, AlertCircle, 
  Search, Filter, BarChart3, List, Users, Clock,
  ArrowRight
} from 'lucide-react';
import { format } from 'date-fns';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line
} from 'recharts';

export const AdminDashboard: React.FC = () => {
  const [reports, setReports] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'list' | 'analytics'>('list');
  const [filter, setFilter] = useState('all');
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [adminNotes, setAdminNotes] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'reports'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setReports(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, []);

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, 'reports', id), {
        status,
        adminNotes,
        updatedAt: serverTimestamp(),
      });
      setSelectedReport(null);
      setAdminNotes('');
    } catch (error) {
      console.error('Update failed', error);
    }
  };

  const filteredReports = reports.filter(r => filter === 'all' || r.status === filter);

  // Analytics Data
  const typeData = reports.reduce((acc: any[], report) => {
    const existing = acc.find(a => a.name === report.type);
    if (existing) existing.value++;
    else acc.push({ name: report.type, value: 1 });
    return acc;
  }, []);

  const statusData = reports.reduce((acc: any[], report) => {
    const existing = acc.find(a => a.name === report.status);
    if (existing) existing.value++;
    else acc.push({ name: report.status, value: 1 });
    return acc;
  }, []);

  const COLORS = ['#2563eb', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#64748b'];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-gray-200 p-6 flex flex-col gap-8">
        <div className="flex items-center gap-2">
          <Shield className="w-8 h-8 text-blue-600" />
          <span className="font-ex-bold text-xl tracking-tight">AdminPanel</span>
        </div>

        <nav className="flex flex-col gap-2">
          {[
            { id: 'list', icon: List, label: 'Reports' },
            { id: 'analytics', icon: BarChart3, label: 'Analytics' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${
                activeTab === item.id 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                  : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="mt-auto pt-6 border-t border-gray-100 flex flex-col gap-4">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs">
              AD
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-bold truncate">Official Admin</p>
              <p className="text-[10px] text-gray-400">authorized_user@brgy.gov</p>
            </div>
          </div>
          <button 
            onClick={() => signOut(auth)}
            className="flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-rose-600 hover:bg-rose-50 transition-all"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-screen p-8">
        {activeTab === 'list' ? (
          <div className="max-w-6xl mx-auto space-y-8">
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold">Incident Log</h1>
                <p className="text-gray-500">Manage community reports and validation.</p>
              </div>
              <div className="flex items-center gap-2 bg-white p-1 rounded-xl shadow-sm border border-gray-100">
                {['all', 'pending', 'investigating', 'resolved'].map((s) => (
                  <button
                    key={s}
                    onClick={() => setFilter(s)}
                    className={`px-4 py-2 rounded-lg text-xs font-bold capitalize transition-all ${
                      filter === s ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-50'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </header>

            <div className="grid gap-4">
              {filteredReports.map((report) => (
                <motion.div
                  layoutId={report.id}
                  key={report.id}
                  className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer flex flex-col sm:flex-row items-center gap-6"
                  onClick={() => {
                    setSelectedReport(report);
                    setAdminNotes(report.adminNotes || '');
                  }}
                >
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 ${
                    report.status === 'pending' ? 'bg-amber-100 text-amber-600' :
                    report.status === 'resolved' ? 'bg-emerald-100 text-emerald-600' :
                    'bg-blue-100 text-blue-600'
                  }`}>
                    <AlertCircle className="w-8 h-8" />
                  </div>
                  <div className="flex-1 text-center sm:text-left">
                    <div className="flex items-center justify-center sm:justify-start gap-4 mb-2">
                       <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                        #{report.id.slice(-6)}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        report.status === 'pending' ? 'bg-amber-50 text-amber-600' :
                        report.status === 'resolved' ? 'bg-emerald-50 text-emerald-600' :
                        'bg-blue-50 text-blue-600'
                      }`}>
                        {report.status}
                      </span>
                    </div>
                    <h3 className="font-bold text-lg">{report.type} Incident</h3>
                    <p className="text-gray-500 text-sm italic">Reporter: {report.reporterName || 'Anonymous'}</p>
                  </div>
                  <div className="text-right hidden lg:block">
                    <p className="text-sm font-bold text-gray-900">{format(report.createdAt?.toDate() || new Date(), 'MMM dd, yyyy')}</p>
                    <p className="text-xs text-gray-400">{format(report.createdAt?.toDate() || new Date(), 'hh:mm a')}</p>
                  </div>
                  <button className="bg-gray-50 p-3 rounded-full hover:bg-gray-100 transition-colors">
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </motion.div>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-6xl mx-auto space-y-8">
             <header>
                <h1 className="text-3xl font-bold text-gray-900">Community Analytics</h1>
                <p className="text-gray-500">Impact and trend overview for the Barangay.</p>
              </header>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: 'Total Reports', value: reports.length, icon: List, color: 'text-blue-600', bg: 'bg-blue-50' },
                  { label: 'Pending Action', value: reports.filter(r => r.status === 'pending').length, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
                  { label: 'Resolved Cases', value: reports.filter(r => r.status === 'resolved').length, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                  { label: 'Avg Feedback', value: '4.8/5', icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
                ].map((stat, i) => (
                  <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                    <div className={`${stat.bg} ${stat.color} w-10 h-10 rounded-xl flex items-center justify-center mb-4`}>
                      <stat.icon className="w-5 h-5" />
                    </div>
                    <p className="text-2xl font-black text-gray-900">{stat.value}</p>
                    <p className="text-xs font-medium text-gray-400">{stat.label}</p>
                  </div>
                ))}
              </div>

              <div className="grid lg:grid-cols-2 gap-8">
                <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 h-[400px]">
                  <h3 className="font-bold text-lg mb-6">Incident Distribution</h3>
                  <ResponsiveContainer width="100%" height="80%">
                    <BarChart data={typeData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                      />
                      <Bar dataKey="value" fill="#2563eb" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 h-[400px]">
                  <h3 className="font-bold text-lg mb-6">Case Status Hub</h3>
                  <ResponsiveContainer width="100%" height="80%">
                    <PieChart>
                      <Pie
                        data={statusData}
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {statusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex flex-wrap justify-center gap-4 mt-2">
                    {statusData.map((entry, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                        <span className="text-[10px] font-bold text-gray-500 uppercase">{entry.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
          </div>
        )}
      </main>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedReport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedReport(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-black">{selectedReport.type} Detail</h2>
                  <p className="text-gray-400 text-sm">Reviewing incident submission from {selectedReport.reporterName}</p>
                </div>
                <button onClick={() => setSelectedReport(null)} className="p-3 hover:bg-gray-100 rounded-full">
                  <XCircle className="w-6 h-6 text-gray-300" />
                </button>
              </div>

              <div className="p-8 grid md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Description</h4>
                    <p className="text-sm bg-gray-50 p-4 rounded-2xl italic text-gray-700 leading-relaxed">
                      "{selectedReport.description}"
                    </p>
                  </div>
                  <div>
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Location</h4>
                    <p className="text-sm font-bold flex items-center gap-2">
                      <Filter className="w-4 h-4 text-blue-600" />
                      {selectedReport.location?.address}
                    </p>
                  </div>
                </div>

                <div className="space-y-6 bg-gray-50 p-6 rounded-[2rem]">
                  <h4 className="font-bold text-gray-900">Validation Actions</h4>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Official Notes</label>
                    <textarea 
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-xl p-3 text-xs focus:ring-2 focus:ring-blue-600 transition-all h-24"
                      placeholder="Add case findings..."
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      onClick={() => handleUpdateStatus(selectedReport.id, 'investigating')}
                      className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-500/20"
                    >
                      Investigate
                    </button>
                    <button 
                      onClick={() => handleUpdateStatus(selectedReport.id, 'resolved')}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white p-3 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-emerald-500/20"
                    >
                      Resolve
                    </button>
                    <button 
                      onClick={() => handleUpdateStatus(selectedReport.id, 'rejected')}
                      className="bg-rose-50 text-rose-600 p-3 rounded-xl text-[10px] font-black uppercase tracking-widest col-span-2 border border-rose-100"
                    >
                      Reject/Fake Report
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
