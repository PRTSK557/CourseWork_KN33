// src/types/carSale.ts

export type SalePriority = 'Low' | 'Medium' | 'High' | 'Urgent';
export type SaleStatus = 'Scheduled' | 'InProgress' | 'Completed' | 'Cancelled';

export interface CarSale {
  id: string;
  saleNumber: string;
  carId: string;
  customerId: string;
  customerName: string;
  customerContact: string;
  title: string;
  description: string;
  priority: SalePriority;
  status: SaleStatus;
  scheduledDate: string;
  completedAt?: string;
  completionNotes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateCarSaleRequest {
  carId: string;
  customerId: string;
  saleNumber: string;
  title: string;
  description: string;
  priority: SalePriority;
  scheduledDate: string;
}