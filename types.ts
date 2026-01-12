
export enum ProcessStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  DELAYED = 'DELAYED'
}

export interface DailyPlan {
  date: string; // ISO Date string YYYY-MM-DD
  quantity: number;
  note?: string;
  isHolidayWork?: boolean;
}

export interface ProductionRow {
  id: string;
  productionLine: string; // New: The main production line (e.g., MCRR, BN85)
  machineCode: string; // The specific machine within that line (e.g., MCRR-01)
  lineNo: number;
  partNo: string;
  partName: string;
  workOrder: string;
  quantityWO: number; // The target quantity
  process: string;
  uph: number; // Units per hour
  status: ProcessStatus;
  colorTag: string; // For the colored row indicators (pink, blue, etc)
  dailyPlans: Record<string, DailyPlan>; // Key is YYYY-MM-DD
}

export interface PlanSettings {
  maxDailyHours: number; // Global default
  dailyMaxCapacities: Record<string, number>; // Specific date overrides
  // Specific dates (format "YYYY-MM-DD") that are holidays/off-days
  holidays: string[]; 
}

export interface MachineLoad {
  machineCode: string;
  dailyHours: Record<string, number>; // date string -> total hours used
}

export interface ScheduleProject {
  id: string;
  name: string;
  clientName: string;
  startDate: Date;
  endDate: Date;
  status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
  lastModified: Date;
}
