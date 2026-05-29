import { create } from 'zustand';
import * as carsApi from '../api/carsApi';
import { parseApiError } from '../utils/apiError';
import type { Car, CarStatus, CreateCarRequest } from '../types/car';

interface CarState {
  cars: Car[];
  isLoading: boolean;
  fetchCars: () => Promise<void>;
  createCar: (payload: CreateCarRequest) => Promise<void>;
  updateCar: (
    id: string,
    payload: {
      make: string;
      model: string;
      color: string;
      price: number;
      removeImage: boolean;
      image?: File | null;
    }
  ) => Promise<void>;
  updateStatus: (id: string, status: CarStatus) => Promise<void>;
}

export const useCarStore = create<CarState>((set) => ({
  cars: [],
  isLoading: false,

  fetchCars: async () => {
    set({ isLoading: true });
    try {
      const cars = await carsApi.fetchCars();
      set({ cars, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  createCar: async (payload) => {
    try {
      await carsApi.createCar(payload);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  updateCar: async (id, payload) => {
    try {
      await carsApi.updateCar(id, payload);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  updateStatus: async (id, status) => {
    try {
      await carsApi.updateCarStatus(id, status);
    } catch (error) {
      throw parseApiError(error);
    }
  },
}));
