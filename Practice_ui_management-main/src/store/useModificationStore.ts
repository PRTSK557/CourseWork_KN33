import { create } from 'zustand';
import * as carPartsApi from '../api/carPartsApi';
import * as schedulesApi from '../api/schedulesApi';
import { parseApiError } from '../utils/apiError';
import type {
  CreateModificationScheduleRequest,
  ModificationSchedule,
  UpdateModificationScheduleRequest,
} from '../types/modificationSchedule';

export type { ModificationSchedule } from '../types/modificationSchedule';
export { MODIFICATION_FREQUENCIES } from '../types/modificationSchedule';

interface ModificationState {
  schedules: ModificationSchedule[];
  isLoading: boolean;
  fetchAllSchedules: () => Promise<void>;
  createSchedule: (data: CreateModificationScheduleRequest) => Promise<void>;
  updateSchedule: (id: string, data: UpdateModificationScheduleRequest) => Promise<void>;
}

export const useModificationStore = create<ModificationState>((set, get) => ({
  schedules: [],
  isLoading: false,

  fetchAllSchedules: async () => {
    set({ isLoading: true });
    try {
      const [schedules, parts] = await Promise.all([
        schedulesApi.fetchModificationSchedules(),
        carPartsApi.fetchCarParts(),
      ]);

      const enriched = schedules.map((schedule) => ({
        ...schedule,
        carPartIds: parts
          .filter((part) => part.modificationScheduleIds.includes(schedule.id))
          .map((part) => part.id),
      }));

      set({ schedules: enriched, isLoading: false });
    } catch {
      set({ isLoading: false, schedules: [] });
    }
  },

  createSchedule: async (data) => {
    try {
      await schedulesApi.createModificationSchedule(data);
      await get().fetchAllSchedules();
    } catch (error) {
      throw parseApiError(error);
    }
  },

  updateSchedule: async (id, data) => {
    try {
      await schedulesApi.updateModificationSchedule(id, data);
      await get().fetchAllSchedules();
    } catch (error) {
      throw parseApiError(error);
    }
  },
}));
