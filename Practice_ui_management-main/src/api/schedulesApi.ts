import apiClient from './apiClient';
import type {
  CreateModificationScheduleRequest,
  ModificationSchedule,
  UpdateModificationScheduleRequest,
} from '../types/modificationSchedule';

export async function fetchModificationSchedules(): Promise<ModificationSchedule[]> {
  const { data } = await apiClient.get<ModificationSchedule[]>('/modification-schedules');
  return data.map(normalizeSchedule);
}

export async function fetchSchedulesByCarId(carId: string): Promise<ModificationSchedule[]> {
  const { data } = await apiClient.get<ModificationSchedule[]>(
    `/modification-schedules/car/${carId}`
  );
  return data.map(normalizeSchedule);
}

export async function createModificationSchedule(
  payload: CreateModificationScheduleRequest
): Promise<string> {
  const { data } = await apiClient.post<{ id: string }>('/modification-schedules', {
    ...payload,
    nextDueDate: new Date(payload.nextDueDate).toISOString(),
    carPartIds: payload.carPartIds,
  });
  return data.id;
}

export async function updateModificationSchedule(
  id: string,
  payload: UpdateModificationScheduleRequest
): Promise<void> {
  await apiClient.put(`/modification-schedules/${id}`, {
    ...payload,
    nextDueDate: new Date(payload.nextDueDate).toISOString(),
    carPartIds: payload.carPartIds,
  });
}

export async function deactivateModificationSchedule(id: string): Promise<void> {
  await apiClient.delete(`/modification-schedules/${id}`);
}

function normalizeSchedule(schedule: ModificationSchedule): ModificationSchedule {
  return {
    ...schedule,
    carPartIds: schedule.carPartIds ?? [],
  };
}
