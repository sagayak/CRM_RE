
import React from 'react';
import { KPIStats } from '../types';

interface DashboardProps {
  stats: KPIStats;
}

const Dashboard: React.FC<DashboardProps> = ({ stats }) => {
  const cards = [
    { label: 'Total Leads', value: stats.total, color: 'text-slate-900', icon: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6' },
    { label: 'New', value: stats.new, color: 'text-blue-600', icon: 'M12 4v16m8-8H4' },
    { label: 'Contacted', value: stats.contacted, color: 'text-yellow-600', icon: 'M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z' },
    { label: 'Site Visits', value: stats.site_visit, color: 'text-purple-600', icon: 'M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z' },
    { label: 'Booked', value: stats.booked, color: 'text-green-600', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
    { label: 'Lost', value: stats.lost, color: 'text-red-600', icon: 'M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-playfair font-bold text-slate-900 tracking-tight">Executive Summary</h2>
          <p className="text-slate-500">Real-time performance metrics from the portfolio</p>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-widest text-slate-400 font-bold mb-1">Portfolio Health</p>
          <div className="flex items-center space-x-2">
            <div className="h-2 w-32 bg-slate-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gold" 
                style={{ width: stats.total ? `${(stats.booked / stats.total) * 100}%` : '0%' }}
              />
            </div>
            <span className="text-sm font-bold text-gold">
              {stats.total ? Math.round((stats.booked / stats.total) * 100) : 0}% Conv.
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {cards.map((card, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all group">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-2 rounded-lg bg-slate-50 group-hover:bg-gold/10 transition-colors`}>
                <svg className={`w-5 h-5 ${card.color}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={card.icon} />
                </svg>
              </div>
            </div>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">{card.label}</p>
            <h3 className={`text-2xl font-bold mt-1 ${card.color}`}>{card.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-12">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="text-xl font-bold text-slate-900 mb-6">Regional Distribution</h3>
          <div className="space-y-6">
             {/* Placeholder for visualized data logic or more stats */}
             <div className="flex items-center justify-between">
                <span className="text-slate-600 font-medium">South District Peaks</span>
                <span className="text-slate-900 font-bold">45%</span>
             </div>
             <div className="w-full bg-slate-100 h-2 rounded-full">
                <div className="bg-slate-900 h-full w-[45%] rounded-full"></div>
             </div>
             
             <div className="flex items-center justify-between mt-4">
                <span className="text-slate-600 font-medium">Harborfront Regency</span>
                <span className="text-slate-900 font-bold">32%</span>
             </div>
             <div className="w-full bg-slate-100 h-2 rounded-full">
                <div className="bg-gold h-full w-[32%] rounded-full"></div>
             </div>

             <div className="flex items-center justify-between mt-4">
                <span className="text-slate-600 font-medium">Skyline Gardens</span>
                <span className="text-slate-900 font-bold">23%</span>
             </div>
             <div className="w-full bg-slate-100 h-2 rounded-full">
                <div className="bg-slate-400 h-full w-[23%] rounded-full"></div>
             </div>
          </div>
        </div>

        <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl flex flex-col justify-center overflow-hidden relative">
          <div className="relative z-10">
            <span className="text-gold uppercase tracking-[0.3em] font-bold text-xs">Premium Insight</span>
            <h3 className="text-3xl font-playfair mt-4 leading-tight">Increase lead engagement by 24% this week</h3>
            <p className="text-slate-400 mt-4 text-lg">Personalized followup via phone within 2 hours of inquiry converts at 3x the standard rate.</p>
            <button className="mt-8 border-2 border-gold text-gold hover:bg-gold hover:text-slate-900 px-8 py-3 rounded-full font-bold transition-all uppercase text-sm tracking-widest">
              View Strategy
            </button>
          </div>
          <div className="absolute top-0 right-0 opacity-10 pointer-events-none transform translate-x-1/4 -translate-y-1/4">
             <svg className="w-96 h-96 text-gold" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
             </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
