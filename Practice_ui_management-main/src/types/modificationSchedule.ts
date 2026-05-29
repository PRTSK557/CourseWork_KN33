export type ModificationFrequency =
  | 'DailyCleaning'
  | 'WeeklyInspection'
  | 'MonthlyDetailing'
  | 'QuarterlyService'
  | 'AnnuallyCertification';

export const MODIFICATION_FREQUENCIES: ModificationFrequency[] = [
  'DailyCleaning',
  'WeeklyInspection',
  'MonthlyDetailing',
  'QuarterlyService',
  'AnnuallyCertification',
];

export interface ModificationSchedule {
  id: string;
  carId: string;
  taskName: string;
  description: string;
  frequency: ModificationFrequency;
  nextDueDate: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string | null;
  carPartIds: string[];
}

export interface CreateModificationScheduleRequest {
  carId: string;
  taskName: string;
  description: string;
  frequency: ModificationFrequency;
  nextDueDate: string;
  carPartIds: string[];
}

export interface UpdateModificationScheduleRequest {
  taskName: string;
  description: string;
  frequency: ModificationFrequency;
  nextDueDate: string;
  carPartIds: string[];
}
