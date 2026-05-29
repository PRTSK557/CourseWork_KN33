import apiClient from './apiClient';
import type { Car, CarStatus, CreateCarRequest } from '../types/car';

export async function fetchCars(): Promise<Car[]> {
  const { data } = await apiClient.get<Car[]>('/cars');
  return data;
}

export async function fetchCarById(id: string): Promise<Car> {
  const { data } = await apiClient.get<Car>(`/cars/${id}`);
  return data;
}

export async function createCar(payload: CreateCarRequest): Promise<string> {
  const { data } = await apiClient.post<{ id: string }>('/cars', {
    ...payload,
    year: new Date(`${payload.year}-01-01T00:00:00Z`).toISOString(),
  });
  return data.id;
}

export async function updateCar(
  id: string,
  payload: {
    make: string;
    model: string;
    color: string;
    price: number;
    removeImage: boolean;
    image?: File | null;
  }
): Promise<void> {
  const formData = new FormData();
  formData.append('make', payload.make);
  formData.append('model', payload.model);
  formData.append('color', payload.color);
  formData.append('price', String(payload.price));
  formData.append('removeImage', String(payload.removeImage));

  if (payload.image) {
    formData.append('image', payload.image);
  }

  await apiClient.put(`/cars/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}

export async function updateCarStatus(id: string, status: CarStatus): Promise<void> {
  await apiClient.patch(`/cars/${id}/status`, { status });
}
