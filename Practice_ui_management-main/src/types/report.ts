import type { PartTrackingStatus } from './carPart';

export type SaleStatus = 'Pending' | 'InProgress' | 'Completed' | 'Cancelled';

export interface ReportDto {
  generatedAtUtc: string;
  fromUtc: string | null;
  toUtc: string | null;
  carSales: CarSalesReportSection;
  carPartsUsage: CarPartsUsageReportSection;
  modificationSchedules: ModificationSchedulesReportSection;
}

export interface CarSalesReportSection {
  items: CarSaleReportItem[];
  totalSalesCount: number;
  completedSalesCount: number;
  totalCompletedRevenue: number;
}

export interface CarSaleReportItem {
  saleId: string;
  saleNumber: string;
  status: SaleStatus;
  carId: string;
  carMake: string;
  carModel: string;
  vinNumber: string;
  carPrice: number;
  scheduledDate: string;
  purchaseDate: string | null;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
}

export interface CarPartsUsageReportSection {
  items: CarPartUsageReportItem[];
  totalPartsCount: number;
  totalPartsCost: number;
}

export interface CarPartUsageReportItem {
  partId: string;
  partName: string;
  partNumber: string;
  unitCost: number;
  trackingStatus: PartTrackingStatus;
  carId: string;
  carMake: string;
  carModel: string;
  linkedSchedules: LinkedScheduleInfo[];
  schedulesFulfilled: string;
  totalCost: number;
}

export interface LinkedScheduleInfo {
  scheduleId: string;
  taskName: string;
  isActive: boolean;
}

export interface ModificationSchedulesReportSection {
  items: ModificationScheduleReportItem[];
  activeCount: number;
  inactiveCount: number;
}

export interface ModificationScheduleReportItem {
  scheduleId: string;
  carId: string;
  carMake: string;
  carModel: string;
  taskName: string;
  description: string;
  frequency: string;
  nextDueDate: string;
  isActive: boolean;
  componentsUsed: string[];
  componentsTotalCost: number;
}
