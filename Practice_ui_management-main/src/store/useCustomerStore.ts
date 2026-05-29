import { create } from 'zustand';
import api from '../api/axios';
import { type Customer, type CustomerStatus, type UpdateCustomerRequest } from '../types/customer';

// Map for API (Numbers) vs UI (Strings)
const statusToNumber: Record<CustomerStatus, number> = { 'Active': 0, 'Inactive': 1, 'Blacklisted': 2 };
const numberToStatus: Record<number, CustomerStatus> = { 0: 'Active', 1: 'Inactive', 2: 'Blacklisted' };

interface CustomerState {
  customers: Customer[];
  isLoading: boolean;
  fetchCustomers: () => Promise<void>;
  createCustomer: (data: any) => Promise<void>;
  updateCustomer: (id: string, data: UpdateCustomerRequest) => Promise<void>;
  updateStatus: (id: string, status: CustomerStatus) => Promise<void>;
}

export const useCustomerStore = create<CustomerState>((set, get) => ({
  customers: [],
  isLoading: false,

  fetchCustomers: async () => {
    set({ isLoading: true });
    try {
      const response = await api.get('/customers');
      const mappedData = response.data.map((c: any) => ({
        ...c,
        status: numberToStatus[c.status] || 'Active'
      }));
      set({ customers: mappedData, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      console.error("Fetch failed", error);
    }
  },

  createCustomer: async (data) => {
    // Backend expects numeric status for Customer
    const payload = {
      ...data,
      status: typeof data.status === 'string' ? statusToNumber[data.status as CustomerStatus] : (data.status ?? 0)
    };
    
    await api.post('/customers', payload);
    await get().fetchCustomers();
  },

  updateCustomer: async (id, data) => {
    await api.put(`/customers/${id}`, data);
    await get().fetchCustomers();
  },

  updateStatus: async (id, status) => {
    try {
      await api.patch(`/customers/${id}/status`, { 
        status: statusToNumber[status] 
      });
      await get().fetchCustomers();
    } catch (error) {
      console.error("Status update failed", error);
    }
  }
}));