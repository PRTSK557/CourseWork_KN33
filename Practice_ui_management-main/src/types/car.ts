export type CarStatus = 'Available' | 'UnderModification' | 'Sold' | 'Reserved';

export interface Car {
  id: string;
  make: string;
  model: string;
  vinNumber: string;
  color: string;
  price: number;
  status: CarStatus;
  year: string;
  imageUrl: string | null;
  aiSummary: string | null;
  createdAt: string;
  updatedAt?: string | null;
  ownerName?: string | null;
  saleDate?: string | null;
  currentModification?: string | null;
}

export interface CreateCarRequest {
  make: string;
  model: string;
  vinNumber: string;
  color: string;
  price: number;
  year: string;
}

export interface UpdateCarFormPayload {
  make: string;
  model: string;
  color: string;
  price: number;
  removeImage: boolean;
  image?: File | null;
}
