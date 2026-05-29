export type PartTrackingStatus = 'Ordered' | 'InStock' | 'Installed' | 'Returned';

export interface CarPart {
    id: string;
    carId: string;
    name: string;
    description: string;
    partNumber: string;
    cost: number;
    trackingStatus: PartTrackingStatus;
    imageUrl: string | null;
    createdAt: string;
    updatedAt?: string | null;
    modificationScheduleIds: string[];
}

export interface CreatePartPayload {
    carId: string;
    name: string;
    partNumber: string;
    cost: number;
    trackingStatus: PartTrackingStatus;
    description: string;
    generateAiSummary: boolean;
    image?: File | null;
}

export interface UpdatePartPayload {
    name: string;
    description: string;
    partNumber: string;
    cost: number;
    trackingStatus: PartTrackingStatus;
    removeImage: boolean;
    generateAiSummary: boolean;
    image?: File | null;
}