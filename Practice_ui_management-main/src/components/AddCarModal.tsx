import { useState } from 'react';
import { 
  DialogRoot, DialogContent, DialogHeader, DialogBody, 
  DialogFooter, DialogBackdrop, Button, Input, Stack, Portal, Text
} from "@chakra-ui/react";
import { useCarStore } from '../store/useCarStore';
import { toaster } from "./ui/toaster";
import { parseApiError } from '../utils/apiError';
import type { ApiErrorDetails } from '../utils/apiError';

interface Props { open: boolean; onClose: () => void; }

export const AddCarModal = ({ open, onClose }: Props) => {
  const { createCar, fetchCars } = useCarStore();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    make: '', model: '', vinNumber: '', color: '', price: 0, 
    year: "2026"
  });

  const handleSubmit = async () => {
    if (!formData.make || !formData.model || !formData.vinNumber) {
        toaster.create({ title: "Please fill in all required fields", type: "error" });
        return;
    }

    setIsSubmitting(true);
    try {
      await createCar({
        make: formData.make,
        model: formData.model,
        vinNumber: formData.vinNumber,
        color: formData.color,
        price: Number(formData.price),
        year: formData.year,
      });

      await fetchCars();
      
      toaster.create({ title: "Vehicle added successfully!", type: "success" });
      setFormData({ make: '', model: '', vinNumber: '', color: '', price: 0, year: "2026" });
      onClose();
    } catch (error) {
      const apiError = error as ApiErrorDetails;
      toaster.create({
        title: apiError.title ?? 'Error adding vehicle',
        description: apiError.message,
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DialogRoot lazyMount open={open} onOpenChange={(e) => !e.open && onClose()}>
      <Portal>
        <DialogBackdrop />
        <DialogContent position="fixed" top="50%" left="50%" transform="translate(-50%, -50%)" width="full" maxW="md" bg="white" borderRadius="xl" boxShadow="2xl">
          <DialogHeader fontSize="xl" fontWeight="bold" borderBottomWidth="1px" py={4}>Add New Vehicle</DialogHeader>
          <DialogBody py="6">
            <Stack gap="4">
              <Stack gap="1">
                <Text fontSize="sm" fontWeight="semibold">Make</Text>
                <Input placeholder="Nissan" value={formData.make} onChange={(e) => setFormData({...formData, make: e.target.value})} />
              </Stack>
              <Stack gap="1">
                <Text fontSize="sm" fontWeight="semibold">Model</Text>
                <Input placeholder="Skyline" value={formData.model} onChange={(e) => setFormData({...formData, model: e.target.value})} />
              </Stack>
              <Stack gap="1">
                <Text fontSize="sm" fontWeight="semibold">VIN Number</Text>
                <Input placeholder="17 Characters" maxLength={17} value={formData.vinNumber} onChange={(e) => setFormData({...formData, vinNumber: e.target.value.toUpperCase()})} />
              </Stack>
              <Stack gap="1">
                <Text fontSize="sm" fontWeight="semibold">Color</Text>
                <Input placeholder="Midnight Blue" value={formData.color} onChange={(e) => setFormData({...formData, color: e.target.value})} />
              </Stack>
              <Stack gap="1">
                <Text fontSize="sm" fontWeight="semibold">Manufacturing Year</Text>
                <Input type="number" value={formData.year} onChange={(e) => setFormData({...formData, year: e.target.value})} />
              </Stack>
              <Stack gap="1">
                <Text fontSize="sm" fontWeight="semibold">Price ($)</Text>
                <Input type="number" value={formData.price} onChange={(e) => setFormData({...formData, price: Number(e.target.value)})} />
              </Stack>
            </Stack>
          </DialogBody>
          <DialogFooter borderTopWidth="1px" py={4} gap={3}>
            <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
            <Button colorPalette="blue" onClick={handleSubmit} loading={isSubmitting}>Save Vehicle</Button>
          </DialogFooter>
        </DialogContent>
      </Portal>
    </DialogRoot>
  );
};