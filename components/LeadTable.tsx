
import React, { useState, useEffect } from 'react';
import { db, auth } from '../services/firebase';
import { 
  collection, query, orderBy, onSnapshot, updateDoc, 
  doc, serverTimestamp, Timestamp, deleteDoc
} from 'firebase/firestore';
import { Lead, LeadStatus } from '../types';
import LeadModal from './LeadModal';

const PAGE_SIZE = 20;

const LeadTable: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filteredLeads, setFilteredLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [configFilter, setConfigFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if (!auth.currentUser) {
      setLoading(false);
      return;
    }

    // Target 'enquiries' sorted by your 'timestamp' field
    const q = query(collection(db, 'enquiries'), orderBy('timestamp', 'desc'));
    
    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        const leadsData = snapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            status: data.status || 'new' // Handle missing status
          } as Lead;
        });
        setLeads(leadsData);
        setLoading(false);
      },
      (err) => {
        console.error("Firestore Listener Error:", err);
        setError("Unable to sync enquiries. Please verify permissions.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    let result = [...leads];

    if (search) {
      result = result.filter(lead => 
        (lead.name?.toLowerCase() || '').includes(search.toLowerCase()) || 
        (lead.phone || '').includes(search)
      );
    }

    if (statusFilter !== 'all') {
      result = result.filter(lead => lead.status === statusFilter);
    }

    if (configFilter !== 'all') {
      result = result.filter(lead => lead.config === configFilter);
    }

    setFilteredLeads(result);
    setCurrentPage(1);
  }, [leads, search, statusFilter, configFilter]);

  const handleStatusChange = async (leadId: string, newStatus: LeadStatus) => {
    try {
      const leadRef = doc(db, 'enquiries', leadId);
      await updateDoc(leadRef, {
        status: newStatus,
        lastUpdated: serverTimestamp()
      });
    } catch (err) {
      console.error("Status update error:", err);
    }
  };

  const handleDelete = async (leadId: string) => {
    if (window.confirm('Delete this record permanently?')) {
      try {
        await deleteDoc(doc(db, 'enquiries', leadId));
      } catch (err) {
        console.error("Delete error:", err);
      }
    }
  };

  const formatDate = (ts: Timestamp) => {
    if (!ts) return '-';
    try {
      return new Date(ts.seconds * 1000).toLocaleDateString('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric'
      });
    } catch (e) {
      return '-';
    }
  };

  const configs = Array.from(new Set(leads.map(l => l.config))).filter(Boolean);
  const totalPages = Math.ceil(filteredLeads.length / PAGE_SIZE);
  const currentLeads = filteredLeads.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold"></div></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
        <div className="flex-1 max-w-md relative">
          <input
            type="text"
            placeholder="Search by name or phone..."
            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-gold outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <select className="bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="site_visit">Site Visit</option>
            <option value="booked">Booked</option>
          </select>

          <select className="bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm" value={configFilter} onChange={(e) => setConfigFilter(e.target.value)}>
            <option value="all">All Configs</option>
            {configs.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-xs uppercase tracking-widest text-slate-400 font-bold">Date</th>
                <th className="px-6 py-4 text-xs uppercase tracking-widest text-slate-400 font-bold">Client</th>
                <th className="px-6 py-4 text-xs uppercase tracking-widest text-slate-400 font-bold">Config</th>
                <th className="px-6 py-4 text-xs uppercase tracking-widest text-slate-400 font-bold">Source</th>
                <th className="px-6 py-4 text-xs uppercase tracking-widest text-slate-400 font-bold">Status</th>
                <th className="px-6 py-4 text-xs uppercase tracking-widest text-slate-400 font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {currentLeads.map((lead) => (
                <tr key={lead.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 text-sm text-slate-500 whitespace-nowrap">{formatDate(lead.timestamp)}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-slate-900">{lead.name}</span>
                      <a href={`tel:${lead.phone}`} className="text-xs text-gold hover:underline">{lead.phone}</a>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 font-medium">{lead.config}</td>
                  <td className="px-6 py-4"><span className="px-2 py-1 bg-slate-100 rounded text-[10px] font-bold text-slate-500 uppercase">{lead.source}</span></td>
                  <td className="px-6 py-4">
                    <select
                      value={lead.status}
                      onChange={(e) => handleStatusChange(lead.id, e.target.value as LeadStatus)}
                      className="text-xs font-bold rounded-lg px-2 py-1 bg-slate-50 border border-slate-200"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="site_visit">Site Visit</option>
                      <option value="booked">Booked</option>
                      <option value="lost">Lost</option>
                    </select>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <button onClick={() => setSelectedLead(lead)} className="p-2 text-slate-400 hover:text-gold transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                      </button>
                      <button onClick={() => handleDelete(lead.id)} className="p-2 text-slate-400 hover:text-red-600 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedLead && <LeadModal lead={selectedLead} onClose={() => setSelectedLead(null)} />}
    </div>
  );
};

export default LeadTable;
