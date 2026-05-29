// src/types/customer.ts
export type CustomerStatus = 'Active' | 'Inactive' | 'Blacklisted';

export interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  address: string;
  status: CustomerStatus;
  createdAt: string;
}

export interface UpdateCustomerRequest {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  address: string;
}