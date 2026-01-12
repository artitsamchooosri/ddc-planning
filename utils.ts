import { ProductionRow, DailyPlan } from './types';

export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('en-US').format(num);
};

export const getDatesInRange = (startDate: Date, endDate: Date): Date[] => {
  const dates: Date[] = [];
  const curr = new Date(startDate);
  // Ensure we compare dates properly by setting time to midnight
  const end = new Date(endDate);
  end.setHours(0, 0, 0, 0);
  curr.setHours(0, 0, 0, 0);

  while (curr <= end) {
    dates.push(new Date(curr));
    curr.setDate(curr.getDate() + 1);
  }
  return dates;
};

export const formatDateKey = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const isSunday = (date: Date): boolean => {
  return date.getDay() === 0;
};

// Excel Export Utility
export const exportToExcel = (data: ProductionRow[], startDate: Date, endDate: Date, fileName: string) => {
  // We use the global XLSX object loaded via CDN in index.html
  // @ts-ignore
  if (typeof window.XLSX === 'undefined') {
    alert('Export library not loaded. Please refresh.');
    return;
  }

  const dates = getDatesInRange(startDate, endDate);
  
  // 1. Prepare Header
  const headers = [
    "No.", 
    "Machine", 
    "Part No.", 
    "Part Name", 
    "WO No.", 
    "Qty (WO)", 
    "UPH", 
    "Total Planned"
  ];
  
  // Add Date Headers
  dates.forEach(d => {
    headers.push(formatDateKey(d));
  });

  // 2. Prepare Data Rows
  const rows = data.map(row => {
    const totalPlanned = Object.values(row.dailyPlans).reduce((sum, p) => sum + p.quantity, 0);
    
    const rowData = [
      row.lineNo,
      row.machineCode,
      row.partNo,
      row.partName,
      row.workOrder,
      row.quantityWO,
      row.uph,
      totalPlanned
    ];

    // Add Daily Plan Data
    dates.forEach(d => {
      const key = formatDateKey(d);
      const qty = row.dailyPlans[key]?.quantity || 0;
      rowData.push(qty === 0 ? '' : qty); // Empty string for cleaner excel
    });

    return rowData;
  });

  // 3. Create Worksheet
  // @ts-ignore
  const wb = window.XLSX.utils.book_new();
  // @ts-ignore
  const ws = window.XLSX.utils.aoa_to_sheet([headers, ...rows]);

  // @ts-ignore
  window.XLSX.utils.book_append_sheet(wb, ws, "Production Plan");
  
  // 4. Download
  // @ts-ignore
  window.XLSX.writeFile(wb, `${fileName}.xlsx`);
};