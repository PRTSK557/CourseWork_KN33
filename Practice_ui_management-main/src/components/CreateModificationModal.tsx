import { 
  Button, Input, Stack, Textarea, Field, Dialog, NativeSelect 
} from '@chakra-ui/react';
import { useState } from 'react';
import { useModificationStore } from '../store/useModificationStore';
import { useCarStore } from '../store/useCarStore';

export const CreateModificationModal = ({ open, setOpen }: { open: boolean, setOpen: (o: boolean) => void }) => {
  const { createSchedule, fetchAllSchedules } = useModificationStore();
  const { cars } = useCarStore();
  
  const [formData, setFormData] = useState({
    carId: '',
    taskName: '',
    description: '',
    frequency: '0',
    nextDueDate: ''
  });

  const handleSubmit = async () => {
    if (!formData.carId || !formData.taskName || !formData.nextDueDate) return;
    try {
      await createSchedule({
        ...formData,
        frequency: parseInt(formData.frequency)
      });
      setOpen(false);
      setFormData({ carId: '', taskName: '', description: '', frequency: '0', nextDueDate: '' });
      await fetchAllSchedules();
    } catch (error) {
      console.error("Creation failed", error);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={(e) => setOpen(e.open)}>
      <Dialog.Content>
        <Dialog.Header><Dialog.Title>New Maintenance Task</Dialog.Title></Dialog.Header>
        <Dialog.Body>
          <Stack gap={4}>
            <Field.Root label="Vehicle">
              <NativeSelect.Root>
                <NativeSelect.Field 
                  placeholder="Select a vehicle"
                  value={formData.carId}
                  onChange={(e) => setFormData({...formData, carId: e.target.value})}
                >
                  {cars.map((car) => (
                    <option key={car.id} value={car.id}>{car.make} {car.model} ({car.vinNumber?.slice(-4)})</option>
                  ))}
                </NativeSelect.Field>
              </NativeSelect.Root>
            </Field.Root>
            <Field.Root label="Task Name">
              <Input value={formData.taskName} onChange={e => setFormData({...formData, taskName: e.target.value})} />
            </Field.Root>
            <Field.Root label="Description">
              <Textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
            </Field.Root>
            <Field.Root label="Frequency">
              <NativeSelect.Root>
                <NativeSelect.Field value={formData.frequency} onChange={(e) => setFormData({...formData, frequency: e.target.value})}>
                  <option value="0">Daily Cleaning</option>
                  <option value="1">Weekly Inspection</option>
                  <option value="2">Monthly Detailing</option>
                  <option value="3">Quarterly Service</option>
                  <option value="4">Annual Certification</option>
                </NativeSelect.Field>
              </NativeSelect.Root>
            </Field.Root>
            <Field.Root label="First Due Date">
              <Input type="date" value={formData.nextDueDate} onChange={e => setFormData({...formData, nextDueDate: e.target.value})} />
            </Field.Root>
          </Stack>
        </Dialog.Body>
        <Dialog.Footer>
          <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          <Button colorPalette="blue" onClick={handleSubmit}>Create Task</Button>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  );
};