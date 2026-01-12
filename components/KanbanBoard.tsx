import React from 'react';
import { ProductionRow, ProcessStatus } from '../types';
import { Clock, CheckCircle, AlertTriangle, PlayCircle, MoreHorizontal } from 'lucide-react';

interface KanbanBoardProps {
  data: ProductionRow[];
  onUpdateStatus: (rowId: string, newStatus: ProcessStatus) => void;
}

const COLUMNS = [
  { id: ProcessStatus.PENDING, title: 'Pending', color: 'bg-slate-100', border: 'border-slate-200', icon: Clock, iconColor: 'text-slate-500' },
  { id: ProcessStatus.IN_PROGRESS, title: 'In Production', color: 'bg-blue-50/50', border: 'border-blue-100', icon: PlayCircle, iconColor: 'text-blue-600' },
  { id: ProcessStatus.DELAYED, title: 'Delayed / Hold', color: 'bg-red-50/50', border: 'border-red-100', icon: AlertTriangle, iconColor: 'text-red-500' },
  { id: ProcessStatus.COMPLETED, title: 'Completed', color: 'bg-emerald-50/50', border: 'border-emerald-100', icon: CheckCircle, iconColor: 'text-emerald-600' },
];

export const KanbanBoard: React.FC<KanbanBoardProps> = ({ data, onUpdateStatus }) => {
  
  const getTasksByStatus = (status: ProcessStatus) => {
    return data.filter(row => row.status === status);
  };

  return (
    <div className="flex-1 h-full overflow-x-auto overflow-y-hidden pb-2">
      <div className="flex h-full gap-6 min-w-[1000px]">
        {COLUMNS.map(col => {
          const tasks = getTasksByStatus(col.id);
          const Icon = col.icon;

          return (
            <div key={col.id} className={`flex-1 flex flex-col h-full rounded-2xl border ${col.border} ${col.color} backdrop-blur-sm transition-all duration-300`}>
              {/* Column Header */}
              <div className="p-4 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                   <div className={`p-1.5 rounded-lg bg-white shadow-sm ${col.iconColor}`}>
                      <Icon size={16} />
                   </div>
                   <h3 className="font-bold text-slate-700 text-sm uppercase tracking-wide">{col.title}</h3>
                </div>
                <span className="bg-white/60 px-2 py-0.5 rounded-md text-xs font-bold text-slate-500 border border-white/50">
                   {tasks.length}
                </span>
              </div>

              {/* Tasks List */}
              <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
                 {tasks.length === 0 && (
                     <div className="h-24 border-2 border-dashed border-slate-300/50 rounded-xl flex items-center justify-center text-slate-400 text-xs font-medium italic">
                        No jobs
                     </div>
                 )}
                 {tasks.map(task => (
                   <div key={task.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all duration-200 group relative">
                      
                      <div className="flex justify-between items-start mb-2">
                          <span className="text-[10px] font-bold px-2 py-1 rounded bg-slate-100 text-slate-600 border border-slate-200">
                             {task.machineCode}
                          </span>
                          <div className="relative group/menu">
                             <button className="text-slate-300 hover:text-indigo-600 transition-colors">
                                <MoreHorizontal size={16} />
                             </button>
                             {/* Simple Hover Menu for Status Change */}
                             <div className="absolute right-0 top-full w-32 bg-white rounded-lg shadow-xl border border-slate-100 p-1 hidden group-hover/menu:block z-50 animate-fade-in">
                                 {Object.values(ProcessStatus).map(s => (
                                     <button 
                                        key={s}
                                        onClick={() => onUpdateStatus(task.id, s)}
                                        className={`block w-full text-left text-[10px] px-2 py-1.5 rounded hover:bg-slate-50 ${s === task.status ? 'font-bold text-indigo-600' : 'text-slate-600'}`}
                                     >
                                        Move to {s}
                                     </button>
                                 ))}
                             </div>
                          </div>
                      </div>

                      <h4 className="font-bold text-slate-800 text-sm mb-1 line-clamp-2" title={task.partName}>
                        {task.partName}
                      </h4>
                      <p className="text-xs text-slate-500 font-mono mb-3">{task.partNo}</p>

                      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                          <div>
                              <p className="text-[10px] text-slate-400 uppercase font-bold">WO Qty</p>
                              <p className="text-xs font-bold text-slate-700">{new Intl.NumberFormat().format(task.quantityWO)}</p>
                          </div>
                          <div className="text-right">
                               <p className="text-[10px] text-slate-400 uppercase font-bold">Line</p>
                               <div className="flex items-center gap-1 justify-end">
                                  <span className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center text-[10px] font-bold border border-indigo-100">
                                    {task.lineNo}
                                  </span>
                               </div>
                          </div>
                      </div>

                      {/* Progress Bar (Simulated based on plans) */}
                      <div className="mt-3 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                         <div className="h-full bg-indigo-500 w-1/3 rounded-full"></div> 
                      </div>
                   </div>
                 ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};