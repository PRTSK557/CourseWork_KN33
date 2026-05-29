import { create } from 'zustand';
import * as carPartsApi from '../api/carPartsApi';
import { parseApiError } from '../utils/apiError';
import type { CarPart, CreatePartPayload, UpdatePartPayload } from '../types/carPart';

interface CarPartState {
    parts: CarPart[];
    isLoading: boolean;
    fetchParts: (carId?: string) => Promise<void>;
    createPart: (payload: CreatePartPayload) => Promise<void>;
    updatePart: (id: string, payload: UpdatePartPayload) => Promise<void>;
    deletePart: (id: string) => Promise<void>;
}

export const useCarPartStore = create<CarPartState>((set) => ({
    parts: [],
    isLoading: false,

    fetchParts: async (carId) => {
        set({ isLoading: true });
        try {
            const parts = await carPartsApi.fetchCarParts(carId);
            set({ parts, isLoading: false });
        } catch {
            set({ isLoading: false, parts: [] });
        }
    },

    createPart: async (payload) => {
        try {
            // Формуємо звичайний JSON об'єкт, бо бекенд очікує [FromBody]
            // Бекенд не приймає картинку при створенні, тому ми її просто ігноруємо
            await carPartsApi.createCarPart({
                carId: payload.carId,
                name: payload.name,
                partNumber: payload.partNumber,
                cost: Number(payload.cost),
                trackingStatus: payload.trackingStatus,
                description: payload.description || '',
                generateAiSummary: payload.generateAiSummary,
            });
        } catch (error) {
            throw parseApiError(error);
        }
    },

    updatePart: async (id, payload) => {
        // Формуємо FormData, бо бекенд очікує [FromForm]
        const formData = new FormData();
        formData.append('name', payload.name);
        formData.append('description', payload.description || '');
        formData.append('partNumber', payload.partNumber);
        formData.append('cost', String(payload.cost));
        formData.append('trackingStatus', payload.trackingStatus);
        formData.append('removeImage', String(payload.removeImage));
        formData.append('generateAiSummary', String(payload.generateAiSummary));

        if (payload.image) {
            formData.append('image', payload.image);
        }

        try {
            await carPartsApi.updateCarPart(id, formData);
        } catch (error) {
            throw parseApiError(error);
        }
    },

    deletePart: async (id) => {
        try {
            await carPartsApi.deleteCarPart(id);
        } catch (error) {
            throw parseApiError(error);
        }
    },
}));