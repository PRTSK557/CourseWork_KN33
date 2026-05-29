import apiClient from './apiClient';
import type { CarPart } from '../types/carPart';

export async function fetchCarParts(carId?: string): Promise<CarPart[]> {
    const { data } = await apiClient.get<CarPart[]>('/car-parts', {
        params: carId ? { carId } : undefined,
    });
    return data;
}

export async function fetchCarPartById(id: string): Promise<CarPart> {
    const { data } = await apiClient.get<CarPart>(`/car-parts/${id}`);
    return data;
}

// СТВОРЕННЯ: Бекенд очікує JSON ([FromBody]). Зображення тут не підтримується бекендом.
export async function createCarPart(payload: {
    carId: string;
    name: string;
    partNumber: string;
    cost: number;
    trackingStatus: string;
    description: string;
    generateAiSummary: boolean;
}): Promise<void> {
    // Axios автоматично відправить це як Content-Type: application/json
    await apiClient.post('/car-parts', payload);
}

// ОНОВЛЕННЯ: Бекенд очікує FormData ([FromForm]).
export async function updateCarPart(id: string, formData: FormData): Promise<void> {
    // Axios автоматично відправить це як Content-Type: multipart/form-data
    await apiClient.put(`/car-parts/${id}`, formData);
}

export async function deleteCarPart(id: string): Promise<void> {
    await apiClient.delete(`/car-parts/${id}`);
}