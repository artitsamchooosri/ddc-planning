import React, { useState, useMemo } from 'react';
import { ProductionRow, PlanSettings, DailyPlan } from '../types';
import { formatNumber, getDatesInRange, formatDateKey } from '../utils';
import { ArrowUp, ArrowDown } from 'lucide-react';

interface ProductionTableProps {
  data: ProductionRow[];
  startDate: Date;
  endDate: Date;
  planSettings: PlanSettings;
  isReadOnly: boolean;
  onUpdatePlan: (rowId: string, dateStr: string, value: number) => void;
  onUpdateMaxCap: (dateStr: string, value: number) => void;
  onToggleHoliday: (dateStr: string) => void;
  onMoveRow: (rowId: string, direction: 'up' | 'down') => void;
  onUpdateLineNo: (rowId: string, newLineNo: number) => void;
}

export const ProductionTable: React.FC<ProductionTableProps> = ({ 
  data, 
  startDate,
  endDate,
  planSettings,
  isReadOnly,
  onUpdatePlan,
  onUpdateMaxCap,
  onToggleHoliday,
  onMoveRow,
  onUpdateLineNo
}) => {
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);

  // Generate all date objects in range
  const dateRange = useMemo(() => getDatesInRange(startDate, endDate), [startDate, endDate]);

  const groupedData = useMemo(() => {
    const groups: Record<string, ProductionRow[]> = {};
    data.forEach(row => {
      if (!groups[row.machineCode]) groups[row.machineCode] = [];
      groups[row.machineCode].push(row);
    });
    return groups;
  }, [data]);

  const isDateHoliday = (dateStr: string) => {
    return planSettings.holidays.includes(dateStr);
  };

  const getCellHeaderClass = (dateStr: string) => {
    const isOff = isDateHoliday(dateStr);
    if (isOff) {
      return `bg-red-600 text-white border-red-700 ${!isReadOnly ? 'cursor-pointer hover:bg-red-500' : ''}`; 
    }
    return 'bg-slate-900 text-slate-200 border-slate-700';
  };

  const getCellBodyClass = (dateStr: string) => {
    const isOff = isDateHoliday(dateStr);
    if (isOff) {
      return 'bg-red-50'; 
    }
    return 'bg-white';
  };
  
  return (
    <div className="flex flex-col flex-1 h-full overflow-hidden bg-white shadow-lg border border-slate-300 rounded-lg">
      <div className="overflow-auto flex-1 relative custom-scrollbar">
        <table className="border-collapse w-full min-w-max text-xs">
          {/* --- Table Header --- */}
          <thead className="shadow-md ring-1 ring-slate-900/10 z-50">
            {/* Row 1: Columns */}
            <tr>
              <th className="p-2 border border-slate-600 w-[50px] sticky top-0 left-0 z-50 bg-slate-900 text-white font-bold h-10">No.</th>
              <th className="p-2 border border-slate-600 w-[80px] sticky top-0 left-[50px] z-50 bg-slate-900 text-white font-bold h-10">M/C</th>
              <th className="p-2 border border-slate-600 w-[120px] sticky top-0 left-[130px] z-50 bg-slate-900 text-white font-semibold h-10">Part No.</th>
              <th className="p-2 border border-slate-600 w-[200px] text-left sticky top-0 left-[250px] z-50 bg-slate-900 text-white font-semibold h-10">Part Name</th>
              <th className="p-2 border border-slate-600 w-[110px] sticky top-0 left-[450px] z-50 bg-slate-900 text-white font-semibold h-10">WO No.</th>
              <th className="p-2 border border-slate-600 w-[80px] sticky top-0 left-[560px] z-50 bg-slate-900 text-white font-semibold h-10">Qty</th>
              <th className="p-2 border border-slate-600 w-[60px] sticky top-0 left-[640px] z-50 bg-slate-900 text-white font-semibold h-10">UPH</th>
              <th className="p-2 border border-slate-600 w-[80px] sticky top-0 left-[700px] z-50 bg-slate-800 text-blue-200 font-bold border-l-2 border-l-slate-500 h-10 shadow-[4px_0_5px_-2px_rgba(0,0,0,0.3)]">Total</th>
              
              {/* Day Columns */}
              {dateRange.map(dateObj => {
                const dateStr = formatDateKey(dateObj);
                const day = dateObj.getDate();
                const monthName = dateObj.toLocaleDateString('en-US', { month: 'short' });

                return (
                  <th 
                    key={dateStr} 
                    className={`p-1 border text-center min-w-[45px] transition-colors h-10 sticky top-0 z-40 ${getCellHeaderClass(dateStr)}`}
                    onClick={() => !isReadOnly && onToggleHoliday(dateStr)}
                    title={isReadOnly ? '' : `Toggle holiday: ${dateStr}`}
                  >
                    <div className="flex flex-col items-center justify-center">
                      <span className="font-bold text-[13px]">{day}</span>
                      <span className="text-[9px] opacity-70 font-normal uppercase leading-none mb-0.5">
                        {monthName}
                      </span>
                    </div>
                  </th>
                );
              })}
            </tr>
            
            {/* Row 2: Daily Max Capacity (Sticky below Row 1) */}
             <tr className="no-print">
              <th className="p-1 border border-slate-300 bg-slate-100 text-slate-500 font-semibold text-[10px] text-right pr-2 sticky top-10 left-0 z-50 shadow-[4px_0_5px_-2px_rgba(0,0,0,0.1)] h-8" colSpan={8}>
                 Max Capacity (Hrs):
              </th>
              {dateRange.map(dateObj => {
                 const dateStr = formatDateKey(dateObj);
                 const dailyMax = planSettings.dailyMaxCapacities[dateStr] ?? planSettings.maxDailyHours;
                 const isCustom = planSettings.dailyMaxCapacities[dateStr] !== undefined;
                 const isHoliday = isDateHoliday(dateStr);

                 return (
                  <th key={dateStr} className={`p-0 border border-slate-300 sticky top-10 z-40 h-8 ${isHoliday ? 'bg-red-50' : isCustom ? 'bg-blue-50' : 'bg-slate-50'}`}>
                      {!isHoliday && (
                        <input 
                            disabled={isReadOnly}
                            type="number"
                            className={`w-full text-center bg-transparent text-[10px] font-bold focus:bg-white outline-none h-full ${isCustom ? 'text-blue-700' : 'text-slate-500'}`}
                            value={dailyMax}
                            onChange={(e) => onUpdateMaxCap(dateStr, Number(e.target.value))}
                        />
                      )}
                  </th>
                 );
              })}
            </tr>
          </thead>

          {/* --- Table Body --- */}
          <tbody className="divide-y divide-slate-300">
            {Object.keys(groupedData).length === 0 && (
                <tr>
                    <td colSpan={8 + dateRange.length} className="p-8 text-center text-slate-400 italic bg-slate-50">
                        No jobs added.
                    </td>
                </tr>
            )}

            {Object.entries(groupedData).map(([machineCode, rows]: [string, ProductionRow[]]) => {
              // Calculate Machine Load per day
              const machineLoadPerDay: Record<string, number> = {};
              dateRange.forEach(d => {
                const dKey = formatDateKey(d);
                let totalHours = 0;
                rows.forEach(row => {
                  const q = row.dailyPlans[dKey]?.quantity || 0;
                  if (row.uph > 0) totalHours += q / row.uph;
                });
                machineLoadPerDay[dKey] = totalHours;
              });

              return (
                <React.Fragment key={machineCode}>
                  {/* Rows for this machine */}
                  {rows.map((row, index) => {
                    const totalPlanned = (Object.values(row.dailyPlans) as DailyPlan[]).reduce((acc, curr) => acc + curr.quantity, 0);
                    const balance = row.quantityWO - totalPlanned;
                    const isOverPlan = balance < 0;
                    const isComplete = balance === 0;
                    const rowBg = hoveredRow === row.id ? 'bg-blue-50/50' : 'bg-white';

                    return (
                      <tr 
                        key={row.id} 
                        className={`group transition-colors h-[32px] ${rowBg}`}
                        onMouseEnter={() => setHoveredRow(row.id)}
                        onMouseLeave={() => setHoveredRow(null)}
                      >
                         {/* 1. Sequence No Column */}
                         <td className={`border-r border-b border-slate-300 text-center sticky left-0 z-30 px-1 ${rowBg} w-[50px]`}>
                             <div className="flex items-center justify-center gap-0.5">
                                 {!isReadOnly && (
                                     <div className="flex flex-col no-print">
                                         <button onClick={() => onMoveRow(row.id, 'up')} className="text-slate-400 hover:text-blue-600 h-2 flex items-center"><ArrowUp size={10} /></button>
                                         <button onClick={() => onMoveRow(row.id, 'down')} className="text-slate-400 hover:text-blue-600 h-2 flex items-center"><ArrowDown size={10} /></button>
                                     </div>
                                 )}
                                 <input 
                                     disabled={isReadOnly}
                                     className="w-8 text-center bg-transparent text-[11px] font-bold outline-none border-b border-transparent hover:border-slate-300 focus:border-blue-500 disabled:border-none" 
                                     value={row.lineNo}
                                     onChange={(e) => onUpdateLineNo(row.id, Number(e.target.value))}
                                 />
                             </div>
                         </td>

                        {/* 2. Machine Column (Grouped) */}
                        <td className={`border-r border-b border-slate-300 font-bold text-slate-800 sticky left-[50px] z-30 px-2 text-center text-[10px] bg-slate-50 w-[80px]`}>
                          {index === 0 ? (
                              <div className="bg-slate-200 rounded py-0.5 border border-slate-300 shadow-sm">
                                  {machineCode}
                              </div>
                          ) : <div className="h-full w-full bg-slate-50/50" />}
                        </td>
                        
                        {/* 3. Part No */}
                        <td className={`border-r border-b border-slate-300 text-slate-700 sticky left-[130px] z-30 px-2 font-mono text-[11px] ${rowBg}`}>
                          {row.partNo}
                        </td>
                        {/* 4. Part Name */}
                        <td className={`border-r border-b border-slate-300 text-slate-600 truncate max-w-[200px] sticky left-[250px] z-30 px-2 ${rowBg}`} title={row.partName}>
                          {row.partName}
                        </td>
                        
                        {/* 5. WO No. */}
                        <td className={`border-r border-b border-slate-300 text-slate-700 text-center relative sticky left-[450px] z-30 px-1 font-medium ${rowBg}`}>
                           <span className="truncate block w-full">{row.workOrder}</span>
                        </td>

                        {/* 6. Qty */}
                        <td className={`border-r border-b border-slate-300 font-semibold text-right text-slate-800 sticky left-[560px] z-30 px-2 bg-slate-50/50`}>
                          {formatNumber(row.quantityWO)}
                        </td>
                        
                        {/* 7. UPH */}
                         <td className={`border-r border-b border-slate-300 text-right text-slate-500 sticky left-[640px] z-30 px-2 bg-slate-50/50`}>{row.uph}</td>
                        
                        {/* 8. Total */}
                        <td className={`border-r border-b border-l-2 border-l-slate-300 border-slate-300 font-bold text-right sticky left-[700px] z-30 px-2 shadow-[4px_0_5px_-2px_rgba(0,0,0,0.1)] ${isOverPlan ? 'text-red-600' : isComplete ? 'text-green-600' : 'text-blue-600'} ${rowBg}`}>
                          {formatNumber(totalPlanned)}
                        </td>
                       
                        {/* Daily Grid Inputs */}
                        {dateRange.map(dateObj => {
                          const dateStr = formatDateKey(dateObj);
                          const plan = row.dailyPlans[dateStr];
                          const hours = plan ? (plan.quantity / row.uph).toFixed(1) : null;
                          const cellClass = getCellBodyClass(dateStr);
                          const isHoliday = isDateHoliday(dateStr);

                          return (
                            <td 
                              key={dateStr} 
                              className={`border-r border-b border-slate-300 p-0 relative ${cellClass} ${hoveredRow === row.id && !isHoliday ? 'bg-blue-50' : ''}`}
                            >
                              <div className="flex flex-col h-full w-full justify-center">
                                <input
                                  type="text"
                                  disabled={isHoliday || isReadOnly}
                                  className={`w-full h-full text-center bg-transparent focus:bg-blue-200 focus:outline-none font-medium text-slate-800 p-0 text-[11px] disabled:cursor-not-allowed`}
                                  value={plan?.quantity || ''}
                                  onChange={(e) => {
                                    const val = e.target.value === '' ? 0 : parseInt(e.target.value);
                                    if (!isNaN(val)) {
                                      onUpdatePlan(row.id, dateStr, val);
                                    }
                                  }}
                                />
                                {hours && (
                                    <div className="absolute top-0 right-0 text-[8px] text-slate-400 leading-none pr-0.5 pt-0.5 pointer-events-none">
                                        {hours}h
                                    </div>
                                )}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}

                  {/* Machine Summary Footer Row - Fully Sticky */}
                  <tr className="bg-slate-100 border-b-2 border-slate-400">
                      {/* 1. Load Label */}
                      <td className="sticky left-0 bg-slate-200 z-30 border-r border-slate-300 text-right pr-2 font-bold text-slate-600 text-[10px] italic h-[24px] w-[50px]">
                         Load:
                      </td>
                      {/* 2. Machine Code */}
                      <td className="sticky left-[50px] bg-slate-200 z-30 border-r border-slate-300 pl-2 font-bold text-slate-700 text-[10px] italic h-[24px] w-[80px]">
                         {machineCode}
                      </td>
                      
                      {/* 3. Spacer covering remaining fixed cols */}
                      <td className="sticky left-[130px] bg-slate-200 z-30 border-r border-slate-300 shadow-[4px_0_5px_-2px_rgba(0,0,0,0.1)]" colSpan={6}>
                      </td>

                      {/* Daily Load Cells */}
                      {dateRange.map(dateObj => {
                          const dateStr = formatDateKey(dateObj);
                          const load = machineLoadPerDay[dateStr] || 0;
                          
                          // Use specific daily capacity if set, otherwise default
                          const dayMax = planSettings.dailyMaxCapacities[dateStr] ?? planSettings.maxDailyHours;

                          const isOverload = load > dayMax;
                          const isClose = load > (dayMax * 0.9);
                          const isHoliday = isDateHoliday(dateStr);
                          
                          if (isHoliday) return <td key={dateStr} className="bg-red-100 border-r border-slate-300"></td>;

                          return (
                              <td key={dateStr} className={`text-center border-r border-slate-300 text-[10px] font-bold h-[24px] ${isOverload ? 'bg-red-200 text-red-800' : isClose ? 'bg-orange-100 text-orange-700' : 'text-slate-500'}`}>
                                  {load > 0 ? load.toFixed(1) : ''}
                              </td>
                          )
                      })}
                  </tr>
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};