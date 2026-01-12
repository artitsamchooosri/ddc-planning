import { ProductionRow, ProcessStatus } from './types';

export const PRODUCTION_LINES = [
  'BN85',
  'MCRR',
  'MCFR',
  'FB1200T',
  'FB800T',
  'FB250T'
];

export const INITIAL_DATA: ProductionRow[] = [
  {
    id: '1',
    productionLine: 'MCRR',
    machineCode: 'MCRR-01',
    lineNo: 1,
    partNo: '2-0002-204',
    partName: 'SPROCKET DRIVEN 37T 420 (High Carbon)',
    workOrder: 'W2518593',
    quantityWO: 1200,
    process: 'CNC Turning',
    uph: 263,
    status: ProcessStatus.IN_PROGRESS,
    colorTag: 'bg-orange-100',
    dailyPlans: {} 
  },
  {
    id: '2',
    productionLine: 'MCRR',
    machineCode: 'MCRR-02',
    lineNo: 2,
    partNo: '2-0004-002',
    partName: 'SPROCKET FINAL DRIVEN 41201-K03-H01 SEMI',
    workOrder: 'W2518597',
    quantityWO: 1200,
    process: 'Teeth Cutting',
    uph: 263,
    status: ProcessStatus.PENDING,
    colorTag: 'bg-blue-50',
    dailyPlans: {}
  },
  {
    id: '3',
    productionLine: 'BN85',
    machineCode: 'BN-HT-01',
    lineNo: 1,
    partNo: '3-NH0000-03',
    partName: 'SPROCKET RR WHEEL B46-54T-428 (Induction)',
    workOrder: 'W2517300',
    quantityWO: 3000,
    process: 'Heat Treatment',
    uph: 263,
    status: ProcessStatus.IN_PROGRESS,
    colorTag: 'bg-yellow-50',
    dailyPlans: {}
  },
  {
    id: '4',
    productionLine: 'FB1200T',
    machineCode: 'FB-PL-01',
    lineNo: 1,
    partNo: '4-2000-204',
    partName: 'SS400 WAVE 3N1 (428-36T) Silver',
    workOrder: 'W2518131',
    quantityWO: 2200,
    process: 'Plating',
    uph: 263,
    status: ProcessStatus.COMPLETED,
    colorTag: 'bg-pink-50',
    dailyPlans: {}
  },
  {
    id: '5',
    productionLine: 'FB800T',
    machineCode: 'FB-PK-01',
    lineNo: 1,
    partNo: '5-2000-039',
    partName: 'SS400 WAVE 125 (428-36T) Black',
    workOrder: 'W2518975',
    quantityWO: 6200,
    process: 'Packing',
    uph: 310,
    status: ProcessStatus.IN_PROGRESS,
    colorTag: 'bg-white',
    dailyPlans: {}
  },
   {
    id: '6',
    productionLine: 'MCFR',
    machineCode: 'MCFR-01',
    lineNo: 1,
    partNo: '7-0000-555',
    partName: 'S20C WAVE 3N1 (428-40T) Gold',
    workOrder: 'W2517320',
    quantityWO: 2700,
    process: 'Assembly',
    uph: 263,
    status: ProcessStatus.DELAYED,
    colorTag: 'bg-blue-100',
    dailyPlans: {}
  },
  {
    id: '7',
    productionLine: 'MCRR',
    machineCode: 'MCRR-01',
    lineNo: 3,
    partNo: '8-0002-220',
    partName: 'SS400 WAVE 3N1 (420-35T) Zinc',
    workOrder: 'W2518553',
    quantityWO: 5000,
    process: 'CNC Turning',
    uph: 263,
    status: ProcessStatus.PENDING,
    colorTag: 'bg-orange-50',
    dailyPlans: {}
  }
];