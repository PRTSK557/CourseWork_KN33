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
import { useCarStore } from '../../store/useCarStore';
import { useCarPartStore } from '../../store/useCarPartStore';
import { toaster } from '../ui/toaster';
import {
  MODIFICATION_FREQUENCIES,
  type ModificationFrequency,
} from '../../types/modificationSchedule';
import type { ApiErrorDetails } from '../../utils/apiError';

export function CreateScheduleModal({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
}) {
  const { createSchedule } = useModificationStore();
  const { cars } = useCarStore();
  const { parts, fetchParts } = useCarPartStore();

  const [carId, setCarId] = useState('');
  const [taskName, setTaskName] = useState('');
  const [description, setDescription] = useState('');
  const [frequency, setFrequency] = useState<ModificationFrequency>('MonthlyDetailing');
  const [nextDueDate, setNextDueDate] = useState('');
  const [selectedPartIds, setSelectedPartIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (carId) {
      void fetchParts(carId);
    }
  }, [carId, fetchParts]);

  const eligibleParts = useMemo(
    () => parts.filter((part) => part.carId === carId),
    [parts, carId]
  );

  const togglePart = (partId: string, checked: boolean) => {
    setSelectedPartIds((current) =>
      checked ? [...current, partId] : current.filter((id) => id !== partId)
    );
  };

  const handleSubmit = async () => {
    if (!carId || !taskName || !nextDueDate) {
      toaster.create({ title: 'Please complete required fields', type: 'error' });
      return;
    }

    setIsSubmitting(true);
    try {
      await createSchedule({
        carId,
        taskName,
        description,
        frequency,
        nextDueDate,
        carPartIds: selectedPartIds,
      });

      toaster.create({ title: 'Schedule created', type: 'success' });
      setOpen(false);
      setCarId('');
      setTaskName('');
      setDescription('');
      setNextDueDate('');
      setSelectedPartIds([]);
    } catch (error) {
      const apiError = error as ApiErrorDetails;
      toaster.create({
        title: apiError.title ?? 'Creation failed',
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
          <Dialog.Title>New Maintenance Task</Dialog.Title>
        </Dialog.Header>
        <Dialog.Body>
          <Stack gap={4}>
            <Field.Root label="Vehicle">
              <NativeSelect.Root>
                <NativeSelect.Field
                  placeholder="Select a vehicle"
                  value={carId}
                  onChange={(e) => {
                    setCarId(e.target.value);
                    setSelectedPartIds([]);
                  }}
                >
                  {cars.map((car) => (
                    <option key={car.id} value={car.id}>
                      {car.make} {car.model} ({car.vinNumber.slice(-4)})
                    </option>
                  ))}
                </NativeSelect.Field>
              </NativeSelect.Root>
            </Field.Root>

            <Field.Root label="Task Name">
              <Input value={taskName} onChange={(e) => setTaskName(e.target.value)} />
            </Field.Root>

            <Field.Root label="Description">
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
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

            <Field.Root label="First Due Date">
              <Input
                type="date"
                value={nextDueDate}
                onChange={(e) => setNextDueDate(e.target.value)}
              />
            </Field.Root>

            <Stack gap={2}>
              <Text fontWeight="semibold" fontSize="sm">
                Link car parts (same vehicle)
              </Text>
              {eligibleParts.length === 0 ? (
                <Text fontSize="sm" color="gray.500">
                  No parts available for this vehicle.
                </Text>
              ) : (
                eligibleParts.map((part) => (
                  <Checkbox.Root
                    key={part.id}
                    checked={selectedPartIds.includes(part.id)}
                    onCheckedChange={(e) => togglePart(part.id, !!e.checked)}
                  >
                    <Checkbox.HiddenInput />
                    <Checkbox.Control>
                      <Checkbox.Indicator />
                    </Checkbox.Control>
                    <Checkbox.Label>
                      {part.name} ({part.partNumber}) — ${part.cost}
                    </Checkbox.Label>
                  </Checkbox.Root>
                ))
              )}
            </Stack>
          </Stack>
        </Dialog.Body>
        <Dialog.Footer>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button colorPalette="blue" loading={isSubmitting} onClick={() => void handleSubmit()}>
            Create Task
          </Button>
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  );
}
