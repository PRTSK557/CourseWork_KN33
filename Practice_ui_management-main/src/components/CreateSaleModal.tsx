import { useState, useEffect } from 'react';
import { 
  DialogRoot, DialogContent, DialogHeader, DialogBody, DialogFooter, 
  DialogBackdrop, Button, Input, Stack, Portal, Box, Text, Field 
} from "@chakra-ui/react";
import { useCarSaleStore } from '../store/useCarSaleStore';
import { useCustomerStore } from '../store/useCustomerStore';
import { useCarStore } from '../store/useCarStore'; 

// 1. Define the Interface (Fixes the 'any' error)
interface SaleData {
  id?: string;
  title: string;
  description: string;
  carId: string;
  customerId: string;
  priority: string;
  saleNumber: string;
}

export const CreateSaleModal = ({ open, onClose, editData }: { open: boolean, onClose: () => void, editData?: SaleData | null }) => {
  const { createSale, updateSale } = useCarSaleStore();
  const { customers, fetchCustomers } = useCustomerStore();
  const { cars, fetchCars } = useCarStore();
  
  const [form, setForm] = useState<SaleData>({ 
    title: '', description: '', carId: '', customerId: '', priority: 'Medium', saleNumber: ''
  });

  // 2. Synchronize Form State (Fixes the cascading render warning)
  // Instead of a naked useEffect that runs every render, we check for 'open' specifically
  useEffect(() => {
    if (open) {
      fetchCustomers();
      fetchCars();
      
      if (editData) {
        setForm({ ...editData });
      } else {
        setForm({ 
          title: '', 
          description: '', 
          carId: '', 
          customerId: '', 
          priority: 'Medium',
          saleNumber: `SAL-${Math.floor(Math.random() * 9000) + 1000}` 
        });
      }
    }
  }, [open, editData]); // Simplified dependencies

  const handleSave = async () => {
    if (editData?.id) {
      await updateSale(editData.id, form);
    } else {
      await createSale({ ...form, scheduledDate: new Date().toISOString() });
    }
    onClose();
  };

  const selectStyle = { 
    padding: '10px', 
    borderRadius: '6px', 
    border: '1px solid #E2E8F0', 
    width: '100%', 
    fontSize: '14px',
    background: 'white' 
  };

  return (
    <DialogRoot open={open} onOpenChange={onClose}>
      <Portal>
        <DialogBackdrop />
        <DialogContent position="fixed" top="50%" left="50%" transform="translate(-50%, -50%)" width="450px" bg="white" p={6} borderRadius="xl">
          <DialogHeader fontSize="xl" fontWeight="bold">
            {editData ? 'Edit Sale' : 'New Sale'}
          </DialogHeader>
          
          <DialogBody>
            <Stack gap="4">
              {/* Priority */}
              <Field.Root>
                <Field.Label fontSize="xs">PRIORITY</Field.Label>
                <select 
                  style={selectStyle} 
                  value={form.priority} 
                  onChange={e => setForm({...form, priority: e.target.value})}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </Field.Root>

              {!editData && (
                <>
                  {/* Vehicle */}
                  <Field.Root>
                    <Field.Label fontSize="xs">VEHICLE</Field.Label>
                    <select 
                      style={selectStyle} 
                      value={form.carId} 
                      onChange={e => setForm({...form, carId: e.target.value})}
                    >
                      <option value="">Select a car...</option>
                      {cars.map(car => (
                        <option key={car.id} value={car.id}>{car.make} {car.model}</option>
                      ))}
                    </select>
                  </Field.Root>

                  {/* Customer */}
                  <Field.Root>
                    <Field.Label fontSize="xs">CUSTOMER</Field.Label>
                    <select 
                      style={selectStyle} 
                      value={form.customerId} 
                      onChange={e => setForm({...form, customerId: e.target.value})}
                    >
                      <option value="">Select a customer...</option>
                      {customers.map(c => (
                        <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>
                      ))}
                    </select>
                  </Field.Root>
                </>
              )}

              <Field.Root>
                <Field.Label fontSize="xs">TOPIC</Field.Label>
                <Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
              </Field.Root>

              <Field.Root>
                <Field.Label fontSize="xs">NOTES</Field.Label>
                <Input value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
              </Field.Root>
            </Stack>
          </DialogBody>

          <DialogFooter mt={6}>
            <Button variant="ghost" onClick={onClose} mr={3}>Cancel</Button>
            <Button colorPalette="blue" onClick={handleSave}>
              {editData ? 'Save Changes' : 'Create Record'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Portal>
    </DialogRoot>
  );
};