import { create } from 'zustand';
import api from '../api/axios';
import type { CarSale } from '../types/carSale';

const priorityMap: Record<number, string> = { 0: 'Low', 1: 'Medium', 2: 'High', 3: 'Urgent' };
const statusMap: Record<number, string> = { 0: 'Pending', 1: 'InProgress', 2: 'Completed', 3: 'Cancelled' };

const priorityToNumber: Record<string, number> = { 'Low': 0, 'Medium': 1, 'High': 2, 'Urgent': 3 };

interface CarSaleState {
    sales: CarSale[];
    isLoading: boolean;
    fetchSales: () => Promise<void>;
    createSale: (request: any) => Promise<void>;
    updateSale: (id: string, request: any) => Promise<void>;
    startSale: (id: string) => Promise<void>;
    completeSale: (id: string, notes: string) => Promise<void>;
    cancelSale: (id: string) => Promise<void>;
}

export const useCarSaleStore = create<CarSaleState>((set, get) => ({
    sales: [],
    isLoading: false,

    fetchSales: async () => {
        set({ isLoading: true });
        try {
            const response = await api.get('/car-sales');
            const mappedData = response.data.map((sale: any) => ({
                ...sale,
                priority: typeof sale.priority === 'number' ? priorityMap[sale.priority] : sale.priority,
                status: typeof sale.status === 'number' ? statusMap[sale.status] : sale.status,
                customerName: sale.customer ? `${sale.customer.firstName} ${sale.customer.lastName}` : "Unknown"
            }));
            set({ sales: mappedData, isLoading: false });
        } catch (error) {
            set({ isLoading: false });
            console.error("Fetch sales failed:", error);
        }
    },

    createSale: async (request) => {
        await api.post('/car-sales', { ...request, priority: priorityToNumber[request.priority] ?? 1 });
        await get().fetchSales();
    },

    updateSale: async (id, request) => {
        await api.put(`/car-sales/${id}`, { ...request, priority: priorityToNumber[request.priority] ?? 1 });
        await get().fetchSales();
    },

    startSale: async (id) => {
        await api.patch(`/car-sales/${id}/start`);
        await get().fetchSales();
    },

    completeSale: async (id, notes) => {
        await api.post(`/car-sales/${id}/complete`, { completionNotes: notes });
        await get().fetchSales();
    },

    cancelSale: async (id) => {
        await api.post(`/car-sales/${id}/cancel`);
        await get().fetchSales();
    }
}));