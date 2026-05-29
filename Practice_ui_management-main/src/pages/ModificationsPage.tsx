import { 
  Box, Heading, Table, Badge, Button, Text, 
  Spinner, IconButton, HStack, Stack, Center, Input, Grid, Card
} from '@chakra-ui/react';
import { 
  LuPlus, LuTriangleAlert, LuPencil, LuSearch,
  LuArrowUpDown, LuChevronUp, LuChevronDown, 
  LuCalendarClock, LuWrench, LuHistory
} from "react-icons/lu";
import { useEffect, useState, useMemo } from 'react';
import { useModificationStore, type ModificationSchedule } from '../store/useModificationStore';
import { useCarStore } from '../store/useCarStore';
import { CreateScheduleModal } from '../components/Schedules/CreateScheduleModal';
import { EditScheduleModal } from '../components/Schedules/EditScheduleModal';

type SortKeys = 'vehicle' | 'taskName' | 'nextDueDate';
type SortOrder = 'asc' | 'desc' | null;

export const ModificationsPage = () => {
  const { schedules, isLoading, fetchAllSchedules } = useModificationStore();
  const { cars, fetchCars } = useCarStore();
  
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<ModificationSchedule | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: SortKeys, order: SortOrder }>({ 
    key: 'nextDueDate', 
    order: 'asc' 
  });

  useEffect(() => { 
    fetchAllSchedules();
    fetchCars();
  }, [fetchAllSchedules, fetchCars]);

  const handleSort = (key: SortKeys) => {
    let order: SortOrder = 'asc';
    if (sortConfig.key === key && sortConfig.order === 'asc') order = 'desc';
    else if (sortConfig.key === key && sortConfig.order === 'desc') order = null;
    setSortConfig({ key, order });
  };

  const processedSchedules = useMemo(() => {
    let filtered = schedules.filter(s => {
      const car = cars.find(c => c.id === s.carId);
      const vehicleName = car ? `${car.make} ${car.model} ${car.vinNumber}` : "Unknown";
      return s.isActive && (
        vehicleName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.taskName.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });

    if (!sortConfig.order) return filtered;

    return [...filtered].sort((a, b) => {
      let aValue: any;
      let bValue: any;

      if (sortConfig.key === 'vehicle') {
        const carA = cars.find(c => c.id === a.carId);
        const carB = cars.find(c => c.id === b.carId);
        aValue = carA ? `${carA.make} ${carA.model}` : "";
        bValue = carB ? `${carB.make} ${carB.model}` : "";
      } else {
        aValue = a[sortConfig.key];
        bValue = b[sortConfig.key];
      }

      if (aValue < bValue) return sortConfig.order === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.order === 'asc' ? 1 : -1;
      return 0;
    });
  }, [schedules, cars, searchQuery, sortConfig]);

  const insights = useMemo(() => {
    const now = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(now.getDate() + 7);

    return {
      overdue: schedules.filter(s => s.isActive && new Date(s.nextDueDate) < now).length,
      upcoming: schedules.filter(s => {
        const d = new Date(s.nextDueDate);
        return s.isActive && d >= now && d <= nextWeek;
      }).length,
      total: schedules.filter(s => s.isActive).length
    };
  }, [schedules]);

  const getStatus = (item: ModificationSchedule) => {
    const overdue = new Date(item.nextDueDate) < new Date();
    return overdue 
      ? { label: "Overdue", color: "red", icon: <LuTriangleAlert size={14} /> } 
      : { label: "Active", color: "green", icon: null };
  };

  const SortIcon = ({ column }: { column: SortKeys }) => {
    if (sortConfig.key !== column || !sortConfig.order) return <LuArrowUpDown size={12} style={{ opacity: 0.3 }} />;
    return sortConfig.order === 'asc' ? <LuChevronUp size={14} /> : <LuChevronDown size={14} />;
  };

  if (isLoading && schedules.length === 0) {
    return (
      <Center h="100vh" bg="gray.50/50">
        <Spinner size="xl" weight="4px" color="blue.600" />
      </Center>
    );
  }

  return (
    <Box p={8} maxW="1400px" mx="auto" bg="gray.50/50" minH="100vh">
      <Stack direction={{ base: "column", lg: "row" }} justify="space-between" align={{ lg: "flex-end" }} mb={8} gap={6}>
        <Box>
          <Badge colorPalette="blue" variant="subtle" mb={2} borderRadius="md">Fleet Health</Badge>
          <Heading size="2xl" tracking="tight" color="gray.800">Maintenance Schedules</Heading>
          <Text color="gray.500">Predictive and recurring service tracking for the entire fleet.</Text>
        </Box>

        <HStack gap={3} w={{ base: "full", lg: "auto" }}>
          <Box position="relative" minW={{ md: "320px" }} flex="1">
            <Input 
              placeholder="Search vehicle or task..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              pl="10" bg="white" borderRadius="xl" border="1px solid" borderColor="gray.200"
              _focus={{ borderColor: 'blue.500', boxShadow: 'sm' }}
            />
            <Box position="absolute" left="3" top="50%" transform="translateY(-50%)" color="gray.400">
              <LuSearch size={18} />
            </Box>
          </Box>
          <Button colorPalette="blue" borderRadius="xl" onClick={() => setIsCreateOpen(true)} gap={2} px={6} boxShadow="sm">
            <LuPlus /> New Task
          </Button>
        </HStack>
      </Stack>

      <Grid templateColumns={{ base: '1fr', md: 'repeat(3, 1fr)' }} gap={6} mb={10}>
        {[
          { label: 'Active Schedules', val: insights.total, icon: LuWrench, color: 'blue' },
          { label: 'Upcoming (7 Days)', val: insights.upcoming, icon: LuCalendarClock, color: 'orange' },
          { label: 'Attention Required', val: insights.overdue, icon: LuTriangleAlert, color: 'red' },
        ].map((stat, i) => (
          <Card.Root key={i} variant="elevated" borderRadius="2xl" border="none" boxShadow="sm">
            <Card.Body py={4}>
              <HStack gap={4}>
                <Box p={3} borderRadius="xl" bg={`${stat.color}.50`} color={`${stat.color}.600`}>
                  <stat.icon size={24} />
                </Box>
                <Box>
                  <Text fontSize="sm" color="gray.500" fontWeight="medium">{stat.label}</Text>
                  <Text fontSize="2xl" fontWeight="bold" color="gray.800">{stat.val}</Text>
                </Box>
              </HStack>
            </Card.Body>
          </Card.Root>
        ))}
      </Grid>

      <CreateScheduleModal open={isCreateOpen} setOpen={setIsCreateOpen} />
      <EditScheduleModal open={isEditOpen} setOpen={setIsEditOpen} schedule={selectedSchedule} />

      <Box bg="white" borderRadius="2xl" border="1px solid" borderColor="gray.200" boxShadow="sm" overflow="hidden">
        <Table.Root variant="line" size="lg" interactive>
          <Table.Header bg="gray.50/80">
            <Table.Row>
              <Table.ColumnHeader cursor="pointer" onClick={() => handleSort('vehicle')}>
                <HStack gap={2}>Vehicle <SortIcon column="vehicle" /></HStack>
              </Table.ColumnHeader>
              <Table.ColumnHeader cursor="pointer" onClick={() => handleSort('taskName')}>
                <HStack gap={2}>Task Details <SortIcon column="taskName" /></HStack>
              </Table.ColumnHeader>
              <Table.ColumnHeader>Status</Table.ColumnHeader>
              <Table.ColumnHeader cursor="pointer" onClick={() => handleSort('nextDueDate')}>
                <HStack gap={2}>Next Due <SortIcon column="nextDueDate" /></HStack>
              </Table.ColumnHeader>
              <Table.ColumnHeader textAlign="right">Actions</Table.ColumnHeader>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {processedSchedules.map((item) => {
              const car = cars.find(c => c.id === item.carId);
              const status = getStatus(item);
              return (
                <Table.Row key={item.id} _hover={{ bg: "blue.50/30" }} transition="background 0.2s">
                  <Table.Cell>
                    <Box>
                      <Text fontWeight="bold" color="gray.800">
                        {car ? `${car.make} ${car.model}` : "Unknown Vehicle"}
                      </Text>
                      <Text fontSize="xs" color="gray.500" fontFamily="mono">
                        {car?.vinNumber || "N/A"}
                      </Text>
                    </Box>
                  </Table.Cell>
                  <Table.Cell>
                    <Stack gap="1">
                      <Text fontWeight="semibold" fontSize="sm" color="gray.700">{item.taskName}</Text>
                      <HStack gap={1}>
                        <LuHistory size={12} color="gray" />
                        <Text fontSize="xs" color="gray.500">
                          {item.frequency}
                        </Text>
                      </HStack>
                    </Stack>
                  </Table.Cell>
                  <Table.Cell>
                    <Badge colorPalette={status.color} variant="surface" borderRadius="full" px={3} gap={1}>
                      {status.icon} {status.label}
                    </Badge>
                  </Table.Cell>
                  <Table.Cell fontSize="sm" fontWeight="medium" color="gray.600">
                    {new Date(item.nextDueDate).toLocaleDateString(undefined, { 
                      year: 'numeric', month: 'short', day: 'numeric' 
                    })}
                  </Table.Cell>
                  <Table.Cell textAlign="right">
                    <IconButton 
                      size="sm" 
                      variant="ghost" 
                      color="gray.400"
                      _hover={{ color: "blue.600", bg: "blue.50" }}
                      onClick={() => { setSelectedSchedule(item); setIsEditOpen(true); }}
                      aria-label="Edit Schedule"
                    >
                      <LuPencil size={18} />
                    </IconButton>
                  </Table.Cell>
                </Table.Row>
              );
            })}
          </Table.Body>
        </Table.Root>

        {processedSchedules.length === 0 && (
          <Box py={24} textAlign="center">
            <LuWrench size={40} style={{ margin: '0 auto 16px', opacity: 0.2 }} />
            <Text color="gray.400" fontSize="lg">No maintenance tasks found matching your criteria.</Text>
            <Button variant="ghost" colorPalette="blue" mt={2} onClick={() => setSearchQuery('')}>
              Clear Search
            </Button>
          </Box>
        )}
      </Box>
    </Box>
  );
};