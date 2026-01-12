import React, { useState, useCallback, useMemo } from 'react';
import { ProductionTable } from './components/ProductionTable';
import { StatsHeader } from './components/StatsHeader';
import { Dashboard } from './components/Dashboard';
import { KanbanBoard } from './components/KanbanBoard';
import { ProductionRow, PlanSettings, ProcessStatus } from './types';
import { getDatesInRange, formatDateKey, exportToExcel } from './utils';
import { PRODUCTION_LINES, INITIAL_DATA } from './constants';
import { 
  Calendar, FileDown, Plus, Search, Settings, 
  Sparkles, X, LayoutDashboard, UserCircle, 
  Table, LogOut, Printer, ChevronRight, LayoutList, Kanban, ChevronLeft, Factory, AlertCircle
} from 'lucide-react';

type AppView = 'DASHBOARD' | 'PLANNER';
type UserRole = 'ADMIN' | 'VIEWER';
type PlannerViewMode = 'TABLE' | 'KANBAN';

// New interface to track project info per line
interface LineProjectInfo {
  title: string;
  startDate: Date;
  endDate: Date;
  isCreated: boolean;
}

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('DASHBOARD');
  const [plannerViewMode, setPlannerViewMode] = useState<PlannerViewMode>('TABLE');
  const [activeLineTab, setActiveLineTab] = useState<string>(PRODUCTION_LINES[0]); 
  
  const [currentUserRole, setCurrentUserRole] = useState<UserRole>('ADMIN');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  
  // State: Per-Line Project Details (Replaces global projectTitle/dateRange)
  const [lineProjects, setLineProjects] = useState<Record<string, LineProjectInfo>>({});

  const [planSettings, setPlanSettings] = useState<PlanSettings>({
    maxDailyHours: 20,
    dailyMaxCapacities: {},
    holidays: [] 
  });
  
  const [showSettings, setShowSettings] = useState(false);
  const [showAddJob, setShowAddJob] = useState(false);
  
  const [data, setData] = useState<ProductionRow[]>(INITIAL_DATA); 
  const [searchTerm, setSearchTerm] = useState('');

  // Add Job Form State
  const [newJob, setNewJob] = useState({
    productionLine: '',
    machineCode: '', 
    partNo: '', 
    partName: '', 
    workOrder: '', 
    qty: 0, 
    uph: 0
  });

  const isReadOnly = currentUserRole === 'VIEWER';

  // --- Derived State for Current Line ---
  const currentProject = useMemo(() => {
      const defaultStart = new Date();
      const defaultEnd = new Date();
      defaultEnd.setDate(defaultStart.getDate() + 30);

      return lineProjects[activeLineTab] || {
          title: 'Draft / Unplanned',
          startDate: defaultStart,
          endDate: defaultEnd,
          isCreated: false
      };
  }, [lineProjects, activeLineTab]);

  // --- Actions ---

  const handleCreateProject = (name: string, startDate: Date, endDate: Date, line: string) => {
    // 1. Set Project Info for this specific line
    setLineProjects(prev => ({
        ...prev,
        [line]: {
            title: name,
            startDate: startDate,
            endDate: endDate,
            isCreated: true
        }
    }));

    // 2. Initialize Holidays for this new range (Optional: could be per line, but sharing global settings for simplicity)
    const dates = getDatesInRange(startDate, endDate);
    const newHolidays: string[] = [...planSettings.holidays];
    dates.forEach(d => {
        if (d.getDay() === 0) { // Auto-add Sundays
            const key = formatDateKey(d);
            if (!newHolidays.includes(key)) newHolidays.push(key);
        }
    });
    setPlanSettings(prev => ({ ...prev, holidays: newHolidays }));

    // 3. Reset Data for THIS line (Fresh Start)
    setData(prev => prev.filter(row => row.productionLine !== line));

    // 4. Navigate
    setActiveLineTab(line); 
    setCurrentView('PLANNER');
  };

  const handleUpdatePlan = useCallback((rowId: string, dateStr: string, value: number) => {
    setData(prevData => prevData.map(row => {
      if (row.id !== rowId) return row;
      const newDailyPlans = { ...row.dailyPlans };
      if (value <= 0) {
        delete newDailyPlans[dateStr];
      } else {
        newDailyPlans[dateStr] = { date: dateStr, quantity: value };
      }
      return { ...row, dailyPlans: newDailyPlans };
    }));
  }, []);

  const handleUpdateStatus = (rowId: string, newStatus: ProcessStatus) => {
      setData(prevData => prevData.map(row => 
          row.id === rowId ? { ...row, status: newStatus } : row
      ));
  };

  const handleUpdateMaxCap = (dateStr: string, value: number) => {
    setPlanSettings(prev => ({
        ...prev,
        dailyMaxCapacities: {
            ...prev.dailyMaxCapacities,
            [dateStr]: value
        }
    }));
  };

  const handleToggleHoliday = (dateStr: string) => {
    setPlanSettings(prev => {
        const exists = prev.holidays.includes(dateStr);
        let newHolidays;
        if (exists) {
            newHolidays = prev.holidays.filter(h => h !== dateStr);
        } else {
            newHolidays = [...prev.holidays, dateStr];
        }
        return { ...prev, holidays: newHolidays };
    });
  };

  const handleMoveRow = (rowId: string, direction: 'up' | 'down') => {
    setData(prevData => {
        const sorted = [...prevData].sort((a, b) => a.lineNo - b.lineNo);
        const index = sorted.findIndex(r => r.id === rowId);
        if (index === -1) return prevData;
        
        if (direction === 'up' && index === 0) return prevData;
        if (direction === 'down' && index === sorted.length - 1) return prevData;

        const swapIndex = direction === 'up' ? index - 1 : index + 1;
        const tempLineNo = sorted[index].lineNo;
        sorted[index].lineNo = sorted[swapIndex].lineNo;
        sorted[swapIndex].lineNo = tempLineNo;
        
        return [...sorted];
    });
  };

  const handleUpdateLineNo = (rowId: string, newLineNo: number) => {
      setData(prevData => {
          return prevData.map(row => 
            row.id === rowId ? { ...row, lineNo: newLineNo } : row
          ); 
      });
  };

  const handleOpenAddJob = () => {
      setNewJob({ 
          productionLine: activeLineTab, 
          machineCode: '', 
          partNo: '', 
          partName: '', 
          workOrder: '', 
          qty: 0, 
          uph: 0 
      });
      setShowAddJob(true);
  };

  const handleAddJobSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJob.productionLine || !newJob.machineCode || !newJob.partNo) return;
    
    // Calculate max line no for THIS line
    const lineData = data.filter(r => r.productionLine === newJob.productionLine);
    const maxLineNo = lineData.length > 0 ? Math.max(...lineData.map(r => r.lineNo)) : 0;
    
    const newRow: ProductionRow = {
        id: Math.random().toString(36).substr(2, 9),
        productionLine: newJob.productionLine,
        machineCode: newJob.machineCode.trim().toUpperCase(),
        lineNo: maxLineNo + 1,
        partNo: newJob.partNo.trim(),
        partName: newJob.partName.trim(),
        workOrder: newJob.workOrder.trim(),
        quantityWO: Number(newJob.qty),
        process: 'Standard',
        uph: Number(newJob.uph),
        status: ProcessStatus.PENDING,
        colorTag: 'bg-white',
        dailyPlans: {}
    };
    setData(prev => [...prev, newRow]);
    setShowAddJob(false);
  };

  const handleGlobalAutoSchedule = () => {
    if (data.length === 0) return;
    
    // Use dates from CURRENT PROJECT
    const currentDates = getDatesInRange(currentProject.startDate, currentProject.endDate);
    const currentSettings = planSettings;
    const safeDefaultMax = (currentSettings.maxDailyHours && currentSettings.maxDailyHours > 0) ? currentSettings.maxDailyHours : 20;

    setData(prevData => {
        const workData = [...prevData]
            .sort((a, b) => a.lineNo - b.lineNo)
            .map(row => {
                // Only clear plans for the active line rows? 
                // Let's clear plans for active line rows to re-schedule them.
                if (row.productionLine === activeLineTab) {
                    return { ...row, dailyPlans: {} };
                }
                return row;
            });
            
        const machineUsage: Record<string, Record<string, number>> = {};
        
        const addUsage = (mc: string, date: string, hours: number) => {
            if (!machineUsage[mc]) machineUsage[mc] = {};
            if (!machineUsage[mc][date]) machineUsage[mc][date] = 0;
            machineUsage[mc][date] += hours;
        };
        const getUsage = (mc: string, date: string) => {
            return machineUsage[mc]?.[date] || 0;
        };

        workData.forEach(row => {
            if (row.productionLine !== activeLineTab) return; 

            const uph = Number(row.uph);
            const qtyWO = Number(row.quantityWO);
            if (uph <= 0 || qtyWO <= 0) return;

            let remainingQty = qtyWO;
            for (const dateObj of currentDates) {
                if (remainingQty <= 0) break;
                const dateStr = formatDateKey(dateObj);
                if (currentSettings.holidays.includes(dateStr)) continue;

                const dailyMax = currentSettings.dailyMaxCapacities[dateStr] ?? safeDefaultMax;
                const currentLoad = getUsage(row.machineCode, dateStr);
                const availableHours = Math.max(0, dailyMax - currentLoad);

                if (availableHours > 0) {
                    const maxQtyPossible = Math.floor(availableHours * uph);
                    const qtyToProduce = Math.min(remainingQty, maxQtyPossible);
                    
                    if (qtyToProduce > 0) {
                        const hoursUsed = qtyToProduce / uph;
                        row.dailyPlans[dateStr] = { date: dateStr, quantity: qtyToProduce };
                        addUsage(row.machineCode, dateStr, hoursUsed);
                        remainingQty -= qtyToProduce;
                    }
                }
            }
        });
        return workData;
    });
  };

  const filteredData = data
    .filter(row => row.productionLine === activeLineTab)
    .filter(row => 
        row.partNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        row.partName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        row.machineCode.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => a.lineNo - b.lineNo);

  const handleExportExcel = () => {
    exportToExcel(filteredData, currentProject.startDate, currentProject.endDate, `${currentProject.title} - ${activeLineTab}`);
  };

  return (
    <div className="h-screen w-screen flex bg-slate-50 text-slate-800 font-sans overflow-hidden selection:bg-indigo-500 selection:text-white">
      
      {/* --- Sidebar --- */}
      <div className={`${isSidebarCollapsed ? 'w-20' : 'w-72'} bg-[#0F172A] text-white flex flex-col shrink-0 transition-all duration-300 ease-in-out no-print relative shadow-2xl z-50 overflow-x-hidden`}>
         <div className="absolute inset-0 bg-gradient-to-b from-[#1e1b4b] to-[#0f172a] pointer-events-none"></div>

         <button
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="absolute -right-3 top-9 bg-white text-indigo-600 p-1.5 rounded-full shadow-lg border border-slate-100 z-50 hover:bg-indigo-50 hover:scale-110 transition-all"
         >
            {isSidebarCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
         </button>

         <div className={`relative z-10 flex items-center ${isSidebarCollapsed ? 'justify-center py-8' : 'p-8'}`}>
            {isSidebarCollapsed ? (
                <h1 className="text-xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">D</h1>
            ) : (
                <h1 className="text-3xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400 whitespace-nowrap">DDC <span className="text-white/60 font-light text-base tracking-normal">Planner</span></h1>
            )}
         </div>

         <nav className="flex-1 px-3 space-y-3 relative z-10">
            <button 
                onClick={() => setCurrentView('DASHBOARD')}
                className={`w-full flex items-center ${isSidebarCollapsed ? 'justify-center px-0 py-3' : 'justify-between px-5 py-4'} rounded-xl transition-all duration-300 group ${currentView === 'DASHBOARD' ? 'bg-indigo-600/90 shadow-lg shadow-indigo-900/50 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
                title={isSidebarCollapsed ? "Dashboard" : ""}
            >
                <div className={`flex items-center ${isSidebarCollapsed ? '' : 'gap-3'}`}>
                   <LayoutDashboard size={20} className={currentView === 'DASHBOARD' ? 'animate-pulse' : ''} />
                   {!isSidebarCollapsed && <span className="font-semibold tracking-wide">Dashboard</span>}
                </div>
            </button>
            
            <button 
                onClick={() => currentView === 'DASHBOARD' && setCurrentView('PLANNER')}
                className={`w-full flex items-center ${isSidebarCollapsed ? 'justify-center px-0 py-3' : 'justify-between px-5 py-4'} rounded-xl transition-all duration-300 group ${currentView === 'PLANNER' ? 'bg-indigo-600/90 shadow-lg shadow-indigo-900/50 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
                title={isSidebarCollapsed ? "Schedule" : ""}
            >
                 <div className={`flex items-center ${isSidebarCollapsed ? '' : 'gap-3'}`}>
                    <Table size={20} className={currentView === 'PLANNER' ? 'animate-pulse' : ''}/>
                    {!isSidebarCollapsed && <span className="font-semibold tracking-wide">Schedule</span>}
                 </div>
            </button>

            {!isSidebarCollapsed && currentView === 'PLANNER' && (
                <div className="mt-8 px-5 animate-fade-in">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Active Lines</p>
                    <div className="space-y-1">
                        {PRODUCTION_LINES.map(line => (
                            <button 
                                key={line}
                                onClick={() => setActiveLineTab(line)}
                                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${activeLineTab === line ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                            >
                                <span>{line}</span>
                                {activeLineTab === line && <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.8)]"></div>}
                            </button>
                        ))}
                    </div>
                </div>
            )}
         </nav>
      </div>

      {/* --- Main Area --- */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative bg-[#F8FAFC]">
        
        {currentView === 'DASHBOARD' && (
             <div className="flex-1 overflow-auto">
                 <Dashboard onCreateProject={handleCreateProject} />
             </div>
        )}

        {currentView === 'PLANNER' && (
            <>
                <header className="glass-header border-b border-slate-200/60 px-6 py-3 flex flex-col shrink-0 z-40 shadow-sm print-hidden gap-3">
                    {/* Top Row: Title & Controls */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 animate-slide-in-right">
                            <div className="flex flex-col">
                                <h1 className="text-xl font-bold text-slate-800 leading-none flex items-center gap-3">
                                    {currentProject.title}
                                    <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-600 text-xs font-bold border border-indigo-100 shadow-sm">
                                        {activeLineTab}
                                    </span>
                                    {!currentProject.isCreated && (
                                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[10px] font-bold border border-slate-200">
                                            UNPLANNED
                                        </span>
                                    )}
                                </h1>
                                <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1.5 font-medium">
                                    <Calendar size={12} />
                                    {currentProject.startDate.toLocaleDateString()} - {currentProject.endDate.toLocaleDateString()}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center space-x-3 no-print animate-slide-in-right [animation-delay:100ms]">
                             <div className="relative group">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={16} />
                                <input 
                                type="text" 
                                placeholder="Search part..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none w-48 transition-all shadow-sm"
                                />
                            </div>
                            <button 
                                onClick={handleExportExcel} 
                                disabled={!currentProject.isCreated && filteredData.length === 0}
                                className={`px-3 py-2 rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-2 ${!currentProject.isCreated && filteredData.length === 0 ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 text-white'}`}
                            >
                                <FileDown size={16} /> Excel
                            </button>
                        </div>
                    </div>

                    {/* Bottom Row: Tabs */}
                    <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pt-1">
                        {PRODUCTION_LINES.map(line => (
                            <button
                                key={line}
                                onClick={() => setActiveLineTab(line)}
                                className={`px-4 py-1.5 rounded-t-lg text-xs font-bold transition-all border-b-2 ${
                                    activeLineTab === line 
                                    ? 'bg-white border-indigo-600 text-indigo-600 shadow-sm translate-y-[1px] z-10' 
                                    : 'bg-slate-100 border-transparent text-slate-500 hover:bg-slate-200 hover:text-slate-700'
                                }`}
                            >
                                {line}
                            </button>
                        ))}
                    </div>
                </header>

                <main className="flex-1 overflow-hidden p-6 flex flex-col relative print-p-0 bg-slate-50/50">
                    <div className="no-print animate-fade-in-up">
                       <StatsHeader 
                            data={filteredData} 
                            startDate={currentProject.startDate} 
                            endDate={currentProject.endDate}
                            planSettings={planSettings}
                        />
                    </div>
                    
                    {/* Toolbar */}
                    {plannerViewMode === 'TABLE' && (
                    <div className="flex items-center justify-between mb-3 no-print animate-fade-in-up [animation-delay:150ms]">
                    <div className="flex items-center gap-4">
                        <div className="bg-white px-4 py-1.5 rounded-lg border border-slate-200 text-xs shadow-sm flex items-center gap-3">
                            <span className="font-bold text-slate-600 uppercase tracking-wide text-[10px]">Daily Cap (Hrs)</span>
                            <div className="flex items-center gap-2">
                                <input 
                                disabled={isReadOnly}
                                type="number" 
                                className="w-12 text-right font-mono text-indigo-600 font-bold border-b-2 border-slate-200 focus:border-indigo-500 outline-none disabled:bg-transparent transition-colors" 
                                value={planSettings.maxDailyHours}
                                onChange={(e) => setPlanSettings({...planSettings, maxDailyHours: Number(e.target.value)})}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex space-x-2">
                        {!isReadOnly && (
                            <button 
                                onClick={handleGlobalAutoSchedule}
                                disabled={!currentProject.isCreated && filteredData.length === 0}
                                className={`flex items-center space-x-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all duration-300 border shadow-sm ${!currentProject.isCreated && filteredData.length === 0 ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed' : 'text-indigo-600 hover:text-white bg-indigo-50 hover:bg-indigo-600 border-indigo-100'}`}
                                title={`Auto Schedule for ${activeLineTab}`}
                            >
                                <Sparkles size={14} />
                                <span>Auto Plan ({activeLineTab})</span>
                            </button>
                        )}
                        
                        <button 
                            onClick={() => setShowSettings(!showSettings)}
                            className={`flex items-center space-x-1.5 text-xs font-medium px-4 py-2 rounded-lg border transition-colors ${showSettings ? 'bg-slate-200 border-slate-300 text-slate-800' : 'bg-white border-slate-200 text-slate-600 hover:text-indigo-600'}`}
                        >
                            <Settings size={14} />
                        </button>
                        
                        {!isReadOnly && (
                            <button 
                                onClick={handleOpenAddJob}
                                className="flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-xs font-bold transition-all duration-300 shadow-lg shadow-indigo-600/20"
                            >
                                <Plus size={14} />
                                <span>Add Job</span>
                            </button>
                        )}
                    </div>
                    </div>
                    )}

                    {/* Quick Settings */}
                    {showSettings && (
                    <div className="mb-4 glass-panel p-5 rounded-2xl shadow-2xl animate-fade-in absolute top-20 right-6 z-50 w-80 border border-white/50">
                        <h3 className="font-bold text-sm text-slate-800 mb-4 flex items-center gap-2 pb-2 border-b border-slate-100">
                            <Settings size={16} className="text-indigo-600"/> Configuration
                        </h3>
                        <div className="space-y-4">
                            <div>
                            <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wide">Default Max Hours / Day</label>
                            <input 
                                disabled={isReadOnly}
                                type="number" 
                                value={planSettings.maxDailyHours}
                                onChange={(e) => setPlanSettings({...planSettings, maxDailyHours: Number(e.target.value)})}
                                className="border border-slate-200 rounded-lg px-3 py-2 w-full text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                            />
                            </div>
                            <div className="pt-2 flex justify-end">
                                <button onClick={() => setShowSettings(false)} className="text-xs font-bold text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-md transition-colors">Close</button>
                            </div>
                        </div>
                    </div>
                    )}

                    {/* Add Job Modal */}
                    {showAddJob && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
                        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-lg border border-slate-200 animate-fade-in-up relative overflow-hidden">
                             <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-indigo-500 to-purple-500"></div>

                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                                    <div className="p-1.5 bg-indigo-100 rounded-lg text-indigo-600"><Plus size={20}/></div>
                                    Add New Job to {activeLineTab}
                                </h3>
                                <button onClick={() => setShowAddJob(false)} className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-2 rounded-full transition-colors"><X size={20}/></button>
                            </div>
                            <form onSubmit={handleAddJobSubmit} className="space-y-5">
                                <div className="grid grid-cols-2 gap-5">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">Production Line</label>
                                        <select 
                                            required
                                            className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none bg-slate-50 font-bold text-slate-700"
                                            value={newJob.productionLine}
                                            onChange={e => setNewJob({...newJob, productionLine: e.target.value})}
                                        >
                                            {PRODUCTION_LINES.map(line => (
                                                <option key={line} value={line}>{line}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">Machine Code</label>
                                        <input 
                                            autoFocus
                                            required
                                            type="text" 
                                            placeholder="e.g. MC-01"
                                            className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none uppercase font-mono"
                                            value={newJob.machineCode}
                                            onChange={e => setNewJob({...newJob, machineCode: e.target.value})}
                                        />
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-5">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">Part No.</label>
                                        <input 
                                            required
                                            type="text" 
                                            className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                                            value={newJob.partNo}
                                            onChange={e => setNewJob({...newJob, partNo: e.target.value})}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">WO No.</label>
                                        <input 
                                            required
                                            type="text" 
                                            className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                                            value={newJob.workOrder}
                                            onChange={e => setNewJob({...newJob, workOrder: e.target.value})}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">Part Name</label>
                                    <input 
                                        type="text" 
                                        className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                                        value={newJob.partName}
                                        onChange={e => setNewJob({...newJob, partName: e.target.value})}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-5">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">Qty</label>
                                        <input 
                                            required
                                            type="number" 
                                            className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-right"
                                            value={newJob.qty}
                                            onChange={e => setNewJob({...newJob, qty: Number(e.target.value)})}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">UPH</label>
                                        <input 
                                            required
                                            type="number" 
                                            className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-right"
                                            value={newJob.uph}
                                            onChange={e => setNewJob({...newJob, uph: Number(e.target.value)})}
                                        />
                                    </div>
                                </div>
                                <div className="pt-4">
                                    <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/30 hover:-translate-y-0.5">
                                        Add Job to Plan
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                    )}

                    <div className={`flex-1 overflow-hidden rounded-xl shadow-xl border border-slate-200 animate-fade-in-up [animation-delay:200ms] ${plannerViewMode === 'KANBAN' ? 'bg-slate-50/50 shadow-none border-none' : ''}`}>
                         {/* Empty State for Unplanned Lines */}
                         {!currentProject.isCreated && filteredData.length === 0 && (
                             <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-white/50 backdrop-blur-[2px]">
                                <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-200 text-center max-w-md animate-fade-in-up">
                                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                                        <AlertCircle size={32} />
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-800 mb-2">No Active Plan for {activeLineTab}</h3>
                                    <p className="text-slate-500 mb-6 text-sm">You haven't created a production schedule for this line yet. Start by adding a job or create a new plan.</p>
                                    <button 
                                        onClick={handleOpenAddJob}
                                        className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-indigo-500/30 hover:bg-indigo-700 transition-all"
                                    >
                                        Add First Job
                                    </button>
                                </div>
                             </div>
                         )}

                        {plannerViewMode === 'TABLE' ? (
                            <ProductionTable 
                                data={filteredData} 
                                startDate={currentProject.startDate}
                                endDate={currentProject.endDate}
                                planSettings={planSettings}
                                isReadOnly={isReadOnly}
                                onUpdatePlan={handleUpdatePlan}
                                onUpdateMaxCap={handleUpdateMaxCap}
                                onToggleHoliday={handleToggleHoliday}
                                onMoveRow={handleMoveRow}
                                onUpdateLineNo={handleUpdateLineNo}
                            />
                        ) : (
                            <KanbanBoard 
                                data={filteredData}
                                onUpdateStatus={handleUpdateStatus}
                            />
                        )}
                    </div>
                </main>
            </>
        )}
      </div>
    </div>
  );
}