
import React, { useState, useEffect } from 'react';
import { db, auth } from '../services/firebase';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { Lead, Note } from '../types';

interface LeadModalProps {
  lead: Lead;
  onClose: () => void;
}

const LeadModal: React.FC<LeadModalProps> = ({ lead, onClose }) => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [newNote, setNewNote] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Corrected path to use 'enquiries'
    const notesRef = collection(db, 'enquiries', lead.id, 'notes');
    const q = query(notesRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Note[];
      setNotes(notesData);
    });

    return () => unsubscribe();
  }, [lead.id]);

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    setLoading(true);
    try {
      const notesRef = collection(db, 'enquiries', lead.id, 'notes');
      await addDoc(notesRef, {
        text: newNote,
        createdAt: serverTimestamp(),
        createdBy: auth.currentUser?.email || 'Unknown User'
      });
      setNewNote('');
    } catch (err) {
      console.error('Error adding note:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (ts: Timestamp) => {
    if (!ts) return 'N/A';
    return new Date(ts.seconds * 1000).toLocaleString();
  };

  const currentStatus = lead.status || 'new';

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">{lead.name}</h2>
            <p className="text-sm text-slate-500 mt-1">Enquiry ID: {lead.id}</p>
          </div>
          <div className="flex items-center space-x-4">
            <span className="px-3 py-1 bg-gold/10 text-gold rounded-full text-xs font-bold uppercase tracking-wider">
              {currentStatus}
            </span>
            <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
              <svg className="w-6 h-6 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-slate-900 border-b pb-2 border-gold/20">Lead Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Email Address</label>
                <p className="text-slate-700 font-medium break-all">{lead.email}</p>
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Phone Number</label>
                <p className="text-gold font-bold">{lead.phone}</p>
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Configuration</label>
                <p className="text-slate-700 font-medium">{lead.config}</p>
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Source</label>
                <p className="text-slate-700 font-medium">{lead.source}</p>
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Inquiry Date</label>
                <p className="text-slate-700 font-medium">{formatDate(lead.timestamp)}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col h-full space-y-4">
            <h3 className="text-lg font-semibold text-slate-900 border-b pb-2 border-gold/20">Timeline & Notes</h3>
            <form onSubmit={handleAddNote} className="space-y-2">
              <textarea
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Add internal note..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-gold outline-none min-h-[100px]"
              />
              <button type="submit" disabled={loading || !newNote.trim()} className="w-full bg-slate-900 text-gold font-bold py-2 rounded-xl hover:bg-slate-800 disabled:opacity-50 transition-all text-sm uppercase tracking-widest">
                {loading ? 'Posting...' : 'Post Update'}
              </button>
            </form>

            <div className="flex-1 space-y-4 overflow-y-auto pr-2 min-h-[250px]">
              {notes.map((note) => (
                <div key={note.id} className="bg-white border-l-4 border-gold p-4 rounded-r-xl shadow-sm">
                  <p className="text-sm text-slate-800 leading-relaxed">{note.text}</p>
                  <div className="flex justify-between items-center mt-3 pt-2 border-t border-slate-50 text-[10px] text-slate-400 font-bold uppercase">
                    <span>{note.createdBy}</span>
                    <span>{formatDate(note.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadModal;
