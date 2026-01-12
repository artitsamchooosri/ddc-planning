import React, { useMemo } from 'react';
import { ProductionRow, DailyPlan, PlanSettings } from '../types';
import { getDatesInRange, formatDateKey } from '../utils';
import { Layers, CheckCircle, AlertTriangle, Clock, Activity, PieChart, TrendingUp } from 'lucide-react';

interface StatsHeaderProps {
  data: ProductionRow[];
  startDate?: Date; // Optional, calculated inside if not passed, but better passed for capacity calc
  endDate?: Date;
  planSettings?: PlanSettings;
}

export const StatsHeader: React.FC<StatsHeaderProps> = ({ 
  data, 
  startDate = new Date(), 
  endDate = new Date(),
  planSettings 
}) => {
  // 1. Calculate Quantities
  const totalWO = data.reduce((acc, row) => acc + row.quantityWO, 0);
  
  const totalPlanned = data.reduce((acc, row) => {
    const plans = Object.values(row.dailyPlans) as DailyPlan[];
    const rowPlan = plans.reduce((sum, p) => sum + p.quantity, 0);
    return acc + rowPlan;
  }, 0);

  const balanceQty = totalWO - totalPlanned;
  const progressPercentage = totalWO > 0 ? Math.min(100, Math.round((totalPlanned / totalWO) * 100)) : 0;

  // 2. Calculate Job Status
  const totalJobs = data.length;
  const completedJobs = data.filter(row => {
    const plans = Object.values(row.dailyPlans) as DailyPlan[];
    const planned = plans.reduce((sum, p) => sum + p.quantity, 0);
    return planned >= row.quantityWO;
  }).length;
  const pendingJobs = totalJobs - completedJobs;

  // 3. Calculate Capacity & Load
  // Need date range to calculate total available hours
  const dateRange = useMemo(() => getDatesInRange(startDate, endDate), [startDate, endDate]);
  
  const stats = useMemo(() => {
    let requiredHours: number = 0;
    let availableHours: number = 0;

    // Calculate Required Hours (Load)
    data.forEach(row => {
       const plans = Object.values(row.dailyPlans) as DailyPlan[];
       const rowQty = plans.reduce((sum, p) => sum + p.quantity, 0);
       if (row.uph > 0) {
           requiredHours += rowQty / row.uph;
       }
    });

    // Calculate Available Hours (Capacity)
    // Formula: Number of Machines * Sum of Daily Hours in Range
    // Note: This assumes each row is a unique machine-job slot. 
    
    if (planSettings) {
        const settings = planSettings; // Capture for closure type safety
        data.forEach(() => { // For each active job line
            dateRange.forEach(d => {
                const dKey = formatDateKey(d);
                if (!settings.holidays.includes(dKey)) {
                    const dailyCap = settings.dailyMaxCapacities[dKey] ?? settings.maxDailyHours;
                    availableHours += dailyCap;
                }
            });
        });
    }

    return { requiredHours, availableHours };
  }, [data, dateRange, planSettings]);

  const capacityUsage = stats.availableHours > 0 
    ? Math.round((stats.requiredHours / stats.availableHours) * 100) 
    : 0;

  // Color logic
  const progressColor = progressPercentage === 100 ? 'text-emerald-500' : 'text-blue-600';
  const progressStroke = progressPercentage === 100 ? 'stroke-emerald-500' : 'stroke-blue-600';

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      
      {/* CARD 1: OVERALL PROGRESS (Radial) */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden group">
        <div className="z-10">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
             <PieChart size={12} /> Planning Progress
          </p>
          <div className="flex items-baseline gap-1">
             <span className={`text-3xl font-black ${progressColor}`}>{progressPercentage}%</span>
             <span className="text-xs text-slate-400 font-medium">Complete</span>
          </div>
          <p className="text-xs text-slate-500 mt-2 font-medium">
            <span className="text-slate-900 font-bold">{new Intl.NumberFormat().format(totalPlanned)}</span> / {new Intl.NumberFormat().format(totalWO)} pcs
          </p>
        </div>
        
        {/* Radial Progress SVG */}
        <div className="relative w-20 h-20 flex-shrink-0">
           <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              {/* Background Circle */}
              <path className="text-slate-100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" />
              {/* Progress Circle */}
              <path className={`${progressStroke} transition-all duration-1000 ease-out`} strokeDasharray={`${progressPercentage}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" strokeWidth="4" strokeLinecap="round" />
           </svg>
           {/* Inner Icon */}
           <div className="absolute inset-0 flex items-center justify-center text-slate-300">
              <Activity size={20} />
           </div>
        </div>
      </div>

      {/* CARD 2: CAPACITY LOAD (Bar Chart) */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col justify-between group">
        <div>
           <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
             <TrendingUp size={12} /> Capacity Load
           </p>
           <div className="flex items-baseline gap-2 mb-2">
             <span className="text-2xl font-bold text-slate-800">{new Intl.NumberFormat().format(Math.round(stats.requiredHours))}</span>
             <span className="text-xs text-slate-400">Hours Used</span>
           </div>
        </div>

        <div>
            <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-1">
                <span>Usage: {capacityUsage}%</span>
                <span>Max: {new Intl.NumberFormat().format(Math.round(stats.availableHours))} h</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-700 ${capacityUsage > 100 ? 'bg-red-500' : capacityUsage > 80 ? 'bg-orange-500' : 'bg-blue-500'}`} 
                  style={{ width: `${Math.min(capacityUsage, 100)}%` }}
                ></div>
            </div>
            {capacityUsage > 100 && (
                <p className="text-[10px] text-red-500 font-bold mt-1 flex items-center gap-1">
                    <AlertTriangle size={10} /> Over Capacity!
                </p>
            )}
        </div>
      </div>

      {/* CARD 3: JOB STATUS */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col justify-between">
         <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
             <Layers size={12} /> Job Completion
         </p>
         <div className="flex items-center gap-4 mt-1">
             <div className="flex-1 p-2 bg-emerald-50 rounded-lg border border-emerald-100 flex flex-col items-center justify-center">
                 <span className="text-xl font-bold text-emerald-700">{completedJobs}</span>
                 <span className="text-[10px] text-emerald-600 font-bold uppercase">Finished</span>
             </div>
             <div className="flex-1 p-2 bg-amber-50 rounded-lg border border-amber-100 flex flex-col items-center justify-center">
                 <span className="text-xl font-bold text-amber-700">{pendingJobs}</span>
                 <span className="text-[10px] text-amber-600 font-bold uppercase">Pending</span>
             </div>
         </div>
      </div>

      {/* CARD 4: BALANCE TO PLAN */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 relative overflow-hidden">
         <div className="absolute top-0 right-0 p-3 opacity-10 text-slate-400">
            <Layers size={64} />
         </div>
         <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Remaining Qty</p>
         <p className={`text-3xl font-black mt-1 ${balanceQty > 0 ? 'text-slate-800' : 'text-emerald-500'}`}>
            {new Intl.NumberFormat().format(balanceQty)}
         </p>
         <p className="text-xs text-slate-400 font-medium mt-1">
             {balanceQty === 0 ? 'All quantities planned' : 'Units waiting for schedule'}
         </p>
         {balanceQty > 0 && (
             <div className="mt-3 flex items-center gap-1 text-[10px] font-bold text-blue-600 bg-blue-50 w-fit px-2 py-1 rounded">
                <Clock size={10} /> Action Needed
             </div>
         )}
         {balanceQty === 0 && (
             <div className="mt-3 flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 w-fit px-2 py-1 rounded">
                <CheckCircle size={10} /> Ready to Produce
             </div>
         )}
      </div>

    </div>
  );
};