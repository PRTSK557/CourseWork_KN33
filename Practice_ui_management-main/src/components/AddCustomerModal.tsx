import { useState } from 'react';
import { 
  DialogRoot, 
  DialogContent, 
  DialogHeader, 
  DialogBody, 
  DialogFooter, 
  DialogBackdrop,
  Button, 
  Input, 
  Stack, 
  Portal, 
  Text 
} from "@chakra-ui/react";
import { useCustomerStore } from '../store/useCustomerStore';
import { toaster } from "./ui/toaster";

export const AddCustomerModal = ({ open, onClose }: { open: boolean, onClose: () => void }) => {
  const { createCustomer } = useCustomerStore();
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', phoneNumber: '', address: '', dateOfBirth: ''
  });

  const handleSubmit = async () => {
    try {
      const payload = {
        ...formData,
        status: 0,
        dateOfBirth: formData.dateOfBirth ? new Date(formData.dateOfBirth).toISOString() : new Date().toISOString()
      };
      await createCustomer(payload);
      toaster.create({ title: "Customer created as Active", type: "success" });
      onClose();
    } catch {
      toaster.create({ title: "Error creating customer", type: "error" });
    }
  };

  return (
    <DialogRoot 
      open={open} 
      onOpenChange={(e) => !e.open && onClose()} 
      placement="center" 
      motionPreset="slide-in-bottom"
      size="md"
    >
      <Portal>
        <DialogBackdrop /> 
        <DialogContent 
          position="fixed" 
          top="50%" 
          left="50%" 
          transform="translate(-50%, -50%)"
          margin="0"
        >
          <DialogHeader fontWeight="bold">Add New Customer</DialogHeader>
          <DialogBody>
            <Stack gap="4">
              <Input placeholder="First Name" onChange={(e) => setFormData({...formData, firstName: e.target.value})} />
              <Input placeholder="Last Name" onChange={(e) => setFormData({...formData, lastName: e.target.value})} />
              <Input placeholder="Email" type="email" onChange={(e) => setFormData({...formData, email: e.target.value})} />
              <Input placeholder="Phone" onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})} />
              <Input placeholder="Address" onChange={(e) => setFormData({...formData, address: e.target.value})} />
              <Stack gap="1">
                <Text fontSize="xs" fontWeight="medium">Date of Birth</Text>
                <Input type="date" onChange={(e) => setFormData({...formData, dateOfBirth: e.target.value})} />
              </Stack>
            </Stack>
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" onClick={onClose} mr="3">Cancel</Button>
            <Button colorPalette="blue" onClick={handleSubmit}>Save Customer</Button>
          </DialogFooter>
        </DialogContent>
      </Portal>
    </DialogRoot>
  );
};