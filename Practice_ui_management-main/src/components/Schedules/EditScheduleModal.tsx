import {
  Button,
  Checkbox,
  Dialog,
  Field,
  Input,
  NativeSelect,
  Stack,
  Text,
  Textarea,
} from '@chakra-ui/react';
import { useEffect, useMemo, useState } from 'react';
import { useModificationStore } from '../../store/useModificationStore';
import { useCarPartStore } from '../../store/useCarPartStore';
import { toaster } from '../ui/toaster';
import {
  MODIFICATION_FREQUENCIES,
  type ModificationFrequency,
  type ModificationSchedule,
} from '../../types/modificationSchedule';
import type { ApiErrorDetails } from '../../utils/apiError';

interface EditProps {
  schedule: ModificationSchedule | null;
  open: boolean;
  setOpen: (open: boolean) => void;
}

export function EditScheduleModal({ schedule, open, setOpen }: EditProps) {
  const { updateSchedule } = useModificationStore();
  const { parts, fetchParts } = useCarPartStore();

  const [taskName, setTaskName] = useState('');
  const [description, setDescription] = useState('');
  const [frequency, setFrequency] = useState<ModificationFrequency>('MonthlyDetailing');
  const [nextDueDate, setNextDueDate] = useState('');
  const [selectedPartIds, setSelectedPartIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!schedule || !open) {
      return;
    }

    setTaskName(schedule.taskName);
    setDescription(schedule.description);
    setFrequency(schedule.frequency);
    setNextDueDate(new Date(schedule.nextDueDate).toISOString().split('T')[0]);
    setSelectedPartIds(schedule.carPartIds ?? []);
    void fetchParts(schedule.carId);
  }, [schedule, open, fetchParts]);

  const eligibleParts = useMemo(
    () => parts.filter((part) => part.carId === schedule?.carId),
    [parts, schedule?.carId]
  );

  const togglePart = (partId: string, checked: boolean) => {
    setSelectedPartIds((current) =>
      checked ? [...current, partId] : current.filter((id) => id !== partId)
    );
  };

  const handleSave = async () => {
    if (!schedule) {
      return;
    }

    setIsSubmitting(true);
    try {
      await updateSchedule(schedule.id, {
        taskName,
        description,
        frequency,
        nextDueDate,
        carPartIds: selectedPartIds,
      });
      toaster.create({ title: 'Schedule updated', type: 'success' });
      setOpen(false);
    } catch (error) {
      const apiError = error as ApiErrorDetails;
      toaster.create({
        title: apiError.title ?? 'Update failed',
        description: apiError.message,
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={(e) => setOpen(e.open)}>
      <Dialog.Content maxW="lg">
        <Dialog.Header>
          <Dialog.Title>Edit Modification Task</Dialog.Title>
        </Dialog.Header>
        <Dialog.Body>
          <Stack gap={4}>
            <Field.Root label="Task Name">
              <Input value={taskName} onChange={(e) => setTaskName(e.target.value)} />
            </Field.Root>
            <Field.Root label="Description">
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
            </Field.Root>
            <Field.Root label="Frequency">
              <NativeSelect.Root>
                <NativeSelect.Field
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value as ModificationFrequency)}
                >
                  {MODIFICATION_FREQUENCIES.map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </NativeSelect.Field>
              </NativeSelect.Root>
            </Field.Root>
            <Field.Root label="Next Due Date">
              <Input
                type="date"
                value={nextDueDate}
                onChange={(e) => setNextDueDate(e.target.value)}
              />
            </Field.Root>
            <Stack gap={2}>
              <Text fontWeight="semibold" fontSize="sm">
                Linked parts
              </Text>
              {eligibleParts.map((part) => (
                <Checkbox.Root
                  key={part.id}
                  checked={selectedPartIds.includes(part.id)}
                  onCheckedChange={(e) => togglePart(part.id, !!e.checked)}
                >
                  <Checkbox.HiddenInput />
                  <Checkbox.Control>
                    <Checkbox.Indicator />
                  </Checkbox.Control>
                  <Checkbox.Label>{part.name}</Checkbox.Label>
                </Checkbox.Root>
              ))}
            </Stack>
          </Stack>
        </Dialog.Body>
        <Dialog.Footer>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button colorPalette="blue" loading={isSubmitting} onClick={() => void handleSave()}>
            Save Changes
          </Button>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  );
}
