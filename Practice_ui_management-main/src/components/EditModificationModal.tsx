import { Button, Input, Stack, Textarea, Field, Dialog, NativeSelect } from '@chakra-ui/react';
import { useState, useEffect } from 'react';
import { useModificationStore, type ModificationSchedule } from '../store/useModificationStore';

interface EditProps {
  schedule: ModificationSchedule | null;
  open: boolean;
  setOpen: (o: boolean) => void;
}

export const EditModificationModal = ({ schedule, open, setOpen }: EditProps) => {
  const { updateSchedule } = useModificationStore();
  const [formData, setFormData] = useState({
    taskName: '',
    description: '',
    frequency: '0',
    nextDueDate: ''
  });

  useEffect(() => {
    if (schedule) {
      setFormData({
        taskName: schedule.taskName,
        description: schedule.description,
        frequency: schedule.frequency.toString(),
        nextDueDate: new Date(schedule.nextDueDate).toISOString().split('T')[0]
      });
    }
  }, [schedule, open]);

  const handleSave = async () => {
    if (!schedule) return;
    await updateSchedule(schedule.id, {
      ...formData,
      frequency: parseInt(formData.frequency),
      nextDueDate: new Date(formData.nextDueDate).toISOString()
    });
    setOpen(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={(e) => setOpen(e.open)}>
      <Dialog.Content>
        <Dialog.Header><Dialog.Title>Edit Modification Task</Dialog.Title></Dialog.Header>
        <Dialog.Body pb={6}>
          <Stack gap={4}>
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
            <Field.Root label="Next Due Date">
              <Input type="date" value={formData.nextDueDate} onChange={e => setFormData({...formData, nextDueDate: e.target.value})} />
            </Field.Root>
          </Stack>
        </Dialog.Body>
        <Dialog.Footer>
          <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          <Button colorPalette="blue" onClick={handleSave}>Save Changes</Button>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  );
};