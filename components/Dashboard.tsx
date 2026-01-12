import React, { useState } from 'react';
import { Plus, FolderOpen, ArrowRight, LayoutGrid, Calendar, ChevronRight, Zap, Factory } from 'lucide-react';
import { formatDateKey } from '../utils';
import { PRODUCTION_LINES } from '../constants';

interface DashboardProps {
  onCreateProject: (name: string, startDate: Date, endDate: Date, line: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onCreateProject }) => {
  const [newProjectName, setNewProjectName] = useState('');
  const [selectedLine, setSelectedLine] = useState(PRODUCTION_LINES[0]); // Default to first line
  
  // Default: Start today, End +30 days
  const today = new Date();
  const nextMonth = new Date(today);
  nextMonth.setDate(today.getDate() + 30);

  const [startDateStr, setStartDateStr] = useState(formatDateKey(today));
  const [endDateStr, setEndDateStr] = useState(formatDateKey(nextMonth));
  const [isHoveringCreate, setIsHoveringCreate] = useState(false);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName || !startDateStr || !endDateStr || !selectedLine) return;
    
    onCreateProject(
      newProjectName, 
      new Date(startDateStr), 
      new Date(endDateStr),
      selectedLine
    );
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6 relative overflow-hidden">
      
      {/* Abstract Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-indigo-200 rounded-full mix-blend-multiply filter blur-[128px] opacity-30 animate-pulse"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-purple-200 rounded-full mix-blend-multiply filter blur-[128px] opacity-30 animate-pulse delay-700"></div>
      </div>

      <div className="max-w-5xl w-full z-10">
        
        {/* Header Section */}
        <div className="text-center mb-12 animate-fade-in-up">
          <div className="inline-flex items-center justify-center p-4 bg-white rounded-2xl shadow-xl shadow-indigo-100 mb-6 relative group cursor-default">
             <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl opacity-0 group-hover:opacity-10 transition-opacity duration-500"></div>
             <div className="bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700 font-black text-4xl tracking-tighter flex items-center gap-2">
                DDC <span className="text-indigo-600 font-light">Planner</span>
             </div>
          </div>
          <h1 className="text-4xl font-bold text-slate-800 mb-3 tracking-tight">
            Production Planning System
          </h1>
          <p className="text-slate-500 text-lg max-w-xl mx-auto leading-relaxed">
            Select your production line and create a new schedule to begin.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Main Action Card: Create New */}
          <div className="lg:col-span-7 animate-fade-in-up [animation-delay:100ms]">
            <div 
                className="bg-white/80 backdrop-blur-xl p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white hover:border-indigo-100 hover:shadow-[0_8px_30px_rgb(79,70,229,0.1)] transition-all duration-300 h-full relative overflow-hidden group"
                onMouseEnter={() => setIsHoveringCreate(true)}
                onMouseLeave={() => setIsHoveringCreate(false)}
            >
              <div className="absolute top-0 right-0 p-32 bg-indigo-50 rounded-full filter blur-3xl opacity-0 group-hover:opacity-50 transition-opacity duration-700 pointer-events-none translate-x-1/2 -translate-y-1/2"></div>
              
              <div className="flex items-center space-x-4 mb-8 relative z-10">
                <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl text-white shadow-lg shadow-indigo-200 transform group-hover:scale-110 transition-transform duration-300">
                  <Plus size={28} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-800">New Schedule</h2>
                  <p className="text-slate-400 text-sm">Create a new production lot</p>
                </div>
              </div>
              
              <form onSubmit={handleCreate} className="space-y-5 relative z-10">
                
                {/* Production Line Selection */}
                <div className="group/input">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 group-focus-within/input:text-indigo-600 transition-colors">Production Line</label>
                  <div className="relative">
                      <Factory className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/input:text-indigo-500 transition-colors" size={20} />
                      <select 
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-12 pr-4 py-4 font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all appearance-none cursor-pointer"
                        value={selectedLine}
                        onChange={(e) => setSelectedLine(e.target.value)}
                      >
                        {PRODUCTION_LINES.map(line => (
                            <option key={line} value={line}>{line}</option>
                        ))}
                      </select>
                      <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none rotate-90" size={16} />
                  </div>
                </div>

                <div className="group/input">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 group-focus-within/input:text-indigo-600 transition-colors">Plan / Project Name</label>
                  <div className="relative">
                      <LayoutGrid className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/input:text-indigo-500 transition-colors" size={20} />
                      <input 
                        type="text" 
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-12 pr-4 py-4 font-medium text-slate-700 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400"
                        placeholder="e.g. Lot A-2024 (High Priority)"
                        value={newProjectName}
                        onChange={(e) => setNewProjectName(e.target.value)}
                        autoFocus
                      />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-5">
                  <div className="group/input">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 group-focus-within/input:text-indigo-600 transition-colors">Start Date</label>
                    <div className="relative">
                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/input:text-indigo-500 transition-colors" size={20} />
                        <input 
                          type="date" 
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-12 pr-4 py-3 font-medium text-slate-700 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                          value={startDateStr}
                          onChange={(e) => setStartDateStr(e.target.value)}
                        />
                    </div>
                  </div>
                  <div className="group/input">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 group-focus-within/input:text-indigo-600 transition-colors">End Date</label>
                    <div className="relative">
                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/input:text-indigo-500 transition-colors" size={20} />
                        <input 
                          type="date" 
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-12 pr-4 py-3 font-medium text-slate-700 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                          value={endDateStr}
                          onChange={(e) => setEndDateStr(e.target.value)}
                        />
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                    <button 
                        type="submit"
                        disabled={!newProjectName}
                        className={`w-full group relative flex items-center justify-center gap-3 py-4 rounded-xl font-bold text-lg transition-all duration-300 shadow-lg ${!newProjectName ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-indigo-500/30 hover:-translate-y-1'}`}
                    >
                        <span>Create Production Plan</span>
                        <ArrowRight size={20} className={`transition-transform duration-300 ${!newProjectName ? '' : 'group-hover:translate-x-1'}`} />
                    </button>
                </div>
              </form>
            </div>
          </div>

          {/* Secondary Card: Recent Projects */}
          <div className="lg:col-span-5 animate-fade-in-up [animation-delay:200ms]">
            <div className="bg-white/60 backdrop-blur-md p-8 rounded-3xl border border-white/50 h-full flex flex-col shadow-sm">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center space-x-3">
                    <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600">
                        <FolderOpen size={24} />
                    </div>
                    <h2 className="text-xl font-bold text-slate-800">Recent Plans</h2>
                </div>
                <button className="text-xs font-bold text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 px-3 py-1.5 rounded-lg transition-colors">
                    View All
                </button>
              </div>

              <div className="space-y-3 flex-1">
                {[
                  { name: 'MCRR: Lot Oct-2025', date: 'Edited 2h ago', status: 'Active', color: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
                  { name: 'BN85: Urgent Lot 44', date: 'Edited 1d ago', status: 'Draft', color: 'text-amber-600 bg-amber-50 border-amber-100' },
                  { name: 'FB1200T: Q3 Schedule', date: 'Edited 3d ago', status: 'Review', color: 'text-blue-600 bg-blue-50 border-blue-100' },
                ].map((item, i) => (
                  <div key={i} className="group flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-100 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-500/5 cursor-pointer transition-all duration-300">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
                        <Factory size={18} fill="currentColor" className="opacity-0 group-hover:opacity-100 absolute transition-opacity duration-300" />
                        <LayoutGrid size={18} className="group-hover:opacity-0 absolute transition-opacity duration-300" />
                      </div>
                      <div>
                        <div className="font-bold text-slate-700 group-hover:text-indigo-700 transition-colors">{item.name}</div>
                        <div className="text-xs text-slate-400 font-medium">{item.date}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${item.color}`}>
                            {item.status}
                        </span>
                        <ChevronRight size={16} className="text-slate-300 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" />
                    </div>
                  </div>
                ))}
                
                <div className="p-4 rounded-2xl border border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 gap-2 hover:bg-slate-50 hover:border-slate-400 transition-colors cursor-pointer min-h-[100px]">
                    <span className="text-sm font-medium">Import from Excel...</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-12 text-center">
            <p className="text-xs font-medium text-slate-400 flex items-center justify-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                System Operational • v2.5.0 Pro
            </p>
        </div>
      </div>
    </div>
  );
};