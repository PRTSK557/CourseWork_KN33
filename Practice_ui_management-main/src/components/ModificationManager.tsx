import { 
  Box, Heading, Table, Badge, Button, Group, Text, 
  Spinner, IconButton, HStack, Stack 
} from '@chakra-ui/react';
import { 
  LuTrash2, LuPlus, LuCircleCheck, LuTriangleAlert 
} from "react-icons/lu";
import { useEffect, useState } from 'react';
import { useModificationStore, ModificationFrequency, ModificationSchedule } from '../store/useModificationStore';
import { useCarStore } from '../store/useCarStore';
import { CreateModificationModal } from '../components/CreateModificationModal';

export const ModificationsPage = () => {
  const { schedules, isLoading, fetchAllSchedules, updateSchedule, deactivateSchedule } = useModificationStore();
  const { cars, fetchCars } = useCarStore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => { 
    fetchAllSchedules();
    fetchCars();
  }, [fetchAllSchedules, fetchCars]);

  const getFrequencyLabel = (f: number) => {
    return ModificationFrequency[f]?.replace(/([A-Z])/g, ' $1').trim() || "One-time";
  };

  const getStatusInfo = (dueDate: string, isActive: boolean) => {
    if (!isActive) return { label: "Inactive", color: "gray" };
    const isOverdue = new Date(dueDate) < new Date();
    return isOverdue 
      ? { label: "Overdue", color: "red" } 
      : { label: "Scheduled", color: "green" };
  };

  const handleComplete = async (item: ModificationSchedule) => {
    const currentDate = new Date(item.nextDueDate);
    let nextDate = new Date(currentDate);

    switch (item.frequency) {
      case ModificationFrequency.DailyCleaning:
        nextDate.setDate(currentDate.getDate() + 1);
        break;
      case ModificationFrequency.WeeklyInspection:
        nextDate.setDate(currentDate.getDate() + 7);
        break;
      case ModificationFrequency.MonthlyDetailing:
        nextDate.setMonth(currentDate.getMonth() + 1);
        break;
      case ModificationFrequency.QuarterlyService:
        nextDate.setMonth(currentDate.getMonth() + 3);
        break;
      case ModificationFrequency.AnnuallyCertification:
        nextDate.setFullYear(currentDate.getFullYear() + 1);
        break;
    }

    try {
      await updateSchedule(item.id, {
        taskName: item.taskName,
        description: item.description,
        frequency: item.frequency,
        nextDueDate: nextDate.toISOString()
      });
      await fetchAllSchedules();
    } catch (error) {
      console.error("Failed to update schedule", error);
    }
  };

  if (isLoading && schedules.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="50vh">
        <Spinner size="xl" color="blue.500" />
      </Box>
    );
  }

  return (
    <Box p={6} maxW="container.xl" mx="auto">
      <HStack justify="space-between" mb={8}>
        <Box>
          <Heading size="lg">Modification & Maintenance</Heading>
          <Text color="gray.500" fontSize="sm">Track recurring tasks across the fleet</Text>
        </Box>
        <Button colorPalette="blue" gap={2} onClick={() => setIsModalOpen(true)}>
          <LuPlus /> Create Global Task
        </Button>
      </HStack>

      <CreateModificationModal open={isModalOpen} setOpen={setIsModalOpen} />
      
      <Box border="1px solid" borderColor="gray.200" borderRadius="lg" overflow="hidden" bg="white" shadow="sm">
        <Table.Root variant="line" size="md" interactive>
          <Table.Header bg="gray.50">
            <Table.Row>
              <Table.ColumnHeader>Due Date</Table.ColumnHeader>
              <Table.ColumnHeader>Vehicle</Table.ColumnHeader>
              <Table.ColumnHeader>Task Details</Table.ColumnHeader>
              <Table.ColumnHeader>Frequency</Table.ColumnHeader>
              <Table.ColumnHeader>Status</Table.ColumnHeader>
              <Table.ColumnHeader textAlign="right">Actions</Table.ColumnHeader>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {schedules.map((item) => {
              const car = cars.find(c => c.id === item.carId);
              const status = getStatusInfo(item.nextDueDate, item.isActive);
              return (
                <Table.Row key={item.id}>
                  <Table.Cell>
                    <Stack gap={0}>
                      <HStack gap={1} color={status.label === "Overdue" ? "red.600" : "gray.700"}>
                        {status.label === "Overdue" && <LuTriangleAlert size={14} />}
                        <Text fontWeight="bold" fontSize="sm">
                          {new Date(item.nextDueDate).toLocaleDateString()}
                        </Text>
                      </HStack>
                      <Text fontSize="xs" color="gray.500">Scheduled</Text>
                    </Stack>
                  </Table.Cell>
                  <Table.Cell>
                    <Text fontWeight="semibold" fontSize="sm">{car ? `${car.make} ${car.model}` : "Unknown"}</Text>
                    <Text fontSize="xs" color="gray.400">{car?.vinNumber || "N/A"}</Text>
                  </Table.Cell>
                  <Table.Cell>
                    <Text fontWeight="bold" fontSize="sm">{item.taskName}</Text>
                    <Text fontSize="xs" color="gray.500" lineClamp={1}>{item.description}</Text>
                  </Table.Cell>
                  <Table.Cell>
                    <Badge variant="subtle" colorPalette="blue">{getFrequencyLabel(item.frequency)}</Badge>
                  </Table.Cell>
                  <Table.Cell>
                    <Badge variant="solid" colorPalette={status.color}>{status.label}</Badge>
                  </Table.Cell>
                  <Table.Cell textAlign="right">
                    <Group justify="flex-end">
                      <IconButton aria-label="Complete" size="sm" variant="ghost" colorPalette="green" onClick={() => handleComplete(item)}>
                        <LuCircleCheck />
                      </IconButton>
                      <IconButton aria-label="Delete" size="sm" variant="ghost" colorPalette="red" onClick={() => deactivateSchedule(item.id)}>
                        <LuTrash2 />
                      </IconButton>
                    </Group>
                  </Table.Cell>
                </Table.Row>
              );
            })}
          </Table.Body>
        </Table.Root>
      </Box>
    </Box>
  );
};