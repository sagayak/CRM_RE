import React, { useState, useEffect } from 'react';
// Fix: Import auth methods from @firebase/auth to resolve "no exported member" errors.
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword } from '@firebase/auth';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { auth, db } from './services/firebase';
import { KPIStats, Lead } from './types';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import LeadTable from './components/LeadTable';

const App: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [stats, setStats] = useState<KPIStats>({
    total: 0, new: 0, contacted: 0, site_visit: 0, booked: 0, lost: 0
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;

    // Use 'enquiries' collection as per the DB structure.
    const q = query(collection(db, 'enquiries'));
    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        const leads = snapshot.docs.map(doc => {
          const data = doc.data() as Lead;
          return { ...data, id: doc.id, status: data.status || 'new' }; // Fallback for existing data
        });
        
        const newStats = {
          total: leads.length,
          new: leads.filter(l => l.status === 'new').length,
          contacted: leads.filter(l => l.status === 'contacted').length,
          site_visit: leads.filter(l => l.status === 'site_visit').length,
          booked: leads.filter(l => l.status === 'booked').length,
          lost: leads.filter(l => l.status === 'lost').length,
        };
        setStats(newStats);
      },
      (error) => {
        console.error("Dashboard Stats Listener Error:", error);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      console.error(err);
      setAuthError(err.message);
    }
  };

  const useDemo = () => {
    setEmail('admin@elysian.com');
    setPassword('password123');
    setIsSignUp(true);
    setAuthError('Credentials filled. Click "Create Account" to register.');
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-900">
        <div className="flex flex-col items-center">
          <h1 className="font-playfair text-4xl text-gold mb-4 animate-pulse uppercase tracking-[0.3em]">Elysian</h1>
          <div className="w-12 h-1 bg-gold rounded-full"></div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex">
        <div className="hidden lg:flex lg:w-1/2 bg-slate-900 items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <img 
              src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1200" 
              alt="Luxury Real Estate" 
              className="w-full h-full object-cover grayscale" 
            />
          </div>
          <div className="relative z-10 text-center p-12">
            <h1 className="font-playfair text-6xl text-gold mb-6 uppercase tracking-[0.2em]">Elysian</h1>
            <p className="text-slate-400 text-xl font-light tracking-wide max-w-md mx-auto">
              Excellence in every lead. The ultimate interface for luxury portfolio management.
            </p>
          </div>
        </div>

        <div className="w-full lg:w-1/2 bg-white flex items-center justify-center p-8">
          <div className="max-w-md w-full">
            <div className="mb-12 text-center lg:text-left">
              <h2 className="text-3xl font-bold text-slate-900 mb-2">
                {isSignUp ? 'New Agent Registration' : 'Consultant Portal'}
              </h2>
              <p className="text-slate-500">Access your active enquiries and analytics.</p>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Workspace Email</label>
                <input
                  type="email"
                  required
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-gold outline-none transition-all"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@elysian.com"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Secure Password</label>
                <input
                  type="password"
                  required
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-gold outline-none transition-all"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>
              
              {authError && <div className="p-4 rounded-xl text-sm font-medium bg-red-50 text-red-600">{authError}</div>}

              <button type="submit" className="w-full bg-slate-900 text-gold font-bold py-4 rounded-2xl hover:bg-slate-800 transition-all uppercase tracking-widest shadow-xl">
                {isSignUp ? 'Create Agent Profile' : 'Access Dashboard'}
              </button>
            </form>

            <div className="mt-8 flex flex-col items-center space-y-4">
              <button onClick={() => setIsSignUp(!isSignUp)} className="text-sm font-semibold text-slate-500 hover:text-gold transition-colors">
                {isSignUp ? 'Already registered? Log In' : "No account? Sign Up"}
              </button>
              <button onClick={useDemo} className="w-full py-3 border-2 border-slate-100 rounded-2xl text-slate-400 text-xs font-bold uppercase tracking-widest hover:border-gold hover:text-gold transition-all">
                Use Demo Credentials
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="pl-64 min-h-screen">
        <header className="h-20 bg-white border-b border-slate-100 flex items-center justify-between px-10 sticky top-0 z-10">
          <div className="flex items-center space-x-2">
            <span className="text-slate-400 text-sm font-medium">Portfolio</span>
            <span className="text-slate-300">/</span>
            <span className="text-slate-900 font-bold text-sm uppercase tracking-widest">
              {activeTab === 'dashboard' ? 'Market Overview' : 'Enquiry Management'}
            </span>
          </div>
          <div className="flex items-center space-x-3">
             <div className="text-right">
                <p className="text-xs font-bold text-slate-900 truncate max-w-[120px]">{user.email?.split('@')[0]}</p>
                <p className="text-[9px] text-slate-400 uppercase font-black tracking-tighter">Authorized Agent</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-900 border border-gold/30 flex items-center justify-center text-[10px] font-bold text-gold uppercase shadow-sm">
                {user.email?.charAt(0) || 'A'}
              </div>
          </div>
        </header>

        <div className="p-10 max-w-[1600px] mx-auto">
          {activeTab === 'dashboard' ? <Dashboard stats={stats} /> : <LeadTable />}
        </div>
      </main>
    </div>
  );
};

export default App;