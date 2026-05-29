import {
    Box, Heading, Table, Badge, Button, Group, Text,
    Spinner, IconButton, HStack, Stack, Input, Grid, Card, Tabs
} from '@chakra-ui/react';
import {
    LuPlay, LuCircleCheck, LuCircleOff, LuPlus, LuPencil, LuEye,
    LuSearch, LuChevronUp, LuChevronDown, LuArrowUpDown,
    LuTrendingUp, LuClock
} from "react-icons/lu";
import { useEffect, useState, useMemo } from 'react';
import { useCarSaleStore } from '../store/useCarSaleStore';
import { useCarStore } from '../store/useCarStore';
import { CreateSaleModal } from '../components/CreateSaleModal';
import { ViewSaleModal } from '../components/ViewSaleModal';
import type { CarSale } from '../types/carSale';

type SortKeys = 'createdAt' | 'saleNumber' | 'customerName' | 'priority' | 'status';
type SortOrder = 'asc' | 'desc' | null;

export const SalesPage = () => {
    const { sales, isLoading, fetchSales, startSale, completeSale, cancelSale } = useCarSaleStore();
    const { fetchCars } = useCarStore();

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingSale, setEditingSale] = useState<CarSale | null>(null);
    const [viewingSale, setViewingSale] = useState<CarSale | null>(null);

    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState('All');
    const [sortConfig, setSortConfig] = useState<{ key: SortKeys, order: SortOrder }>({
        key: 'createdAt',
        order: 'desc'
    });

    useEffect(() => {
        fetchSales();
        fetchCars();
    }, [fetchSales, fetchCars]);

    const handleSort = (key: SortKeys) => {
        let order: SortOrder = 'asc';
        if (sortConfig.key === key && sortConfig.order === 'asc') order = 'desc';
        else if (sortConfig.key === key && sortConfig.order === 'desc') order = null;
        setSortConfig({ key, order });
    };

    const processedSales = useMemo(() => {
        let filtered = sales.filter(s => {
            const matchesSearch = s.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                s.saleNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                s.title.toLowerCase().includes(searchQuery.toLowerCase());

            const matchesTab = activeTab === 'All' || s.status === activeTab;

            return matchesSearch && matchesTab;
        });

        if (!sortConfig.order) return filtered;

        const priorityWeight: Record<string, number> = { 'Urgent': 4, 'High': 3, 'Medium': 2, 'Low': 1 };

        return [...filtered].sort((a, b) => {
            let aVal: any = a[sortConfig.key];
            let bVal: any = b[sortConfig.key];
            if (sortConfig.key === 'priority') {
                aVal = priorityWeight[a.priority] || 0;
                bVal = priorityWeight[b.priority] || 0;
            }
            if (sortConfig.key === 'createdAt') {
                aVal = new Date(a.createdAt).getTime();
                bVal = new Date(b.createdAt).getTime();
            }
            if (aVal < bVal) return sortConfig.order === 'asc' ? -1 : 1;
            if (aVal > bVal) return sortConfig.order === 'asc' ? 1 : -1;
            return 0;
        });
    }, [sales, sortConfig, searchQuery, activeTab]);

    const stats = useMemo(() => ({
        active: sales.filter(s => s.status === 'InProgress').length,
        pending: sales.filter(s => s.status === 'Scheduled').length,
        completedToday: sales.filter(s => s.status === 'Completed' &&
            new Date(s.createdAt).toDateString() === new Date().toDateString()).length,
    }), [sales]);

    const getPriorityColor = (p: string) => {
        switch (p) {
            case 'Urgent': return 'red';
            case 'High': return 'orange';
            case 'Medium': return 'blue';
            default: return 'gray';
        }
    };

    const SortIcon = ({ column }: { column: SortKeys }) => {
        if (sortConfig.key !== column || !sortConfig.order) return <LuArrowUpDown size={12} style={{ opacity: 0.3 }} />;
        return sortConfig.order === 'asc' ? <LuChevronUp size={12} /> : <LuChevronDown size={12} />;
    };

    if (isLoading && sales.length === 0) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" height="100vh" bg="gray.50/50">
                <Spinner size="xl" color="blue.600" />
            </Box>
        );
    }

    return (
        <Box p={8} maxW="1400px" mx="auto" bg="gray.50/50" minH="100vh">
            <Stack direction={{ base: 'column', lg: 'row' }} justify="space-between" align={{ lg: 'flex-end' }} mb={8} gap={6}>
                <Box>
                    <Badge colorPalette="blue" variant="subtle" mb={2} borderRadius="md">Revenue Operations</Badge>
                    <Heading size="2xl" tracking="tight" color="gray.800">Sales Pipeline</Heading>
                    <Text color="gray.500">Monitor deal flow and customer handovers.</Text>
                </Box>

                <HStack gap={3}>
                    <Box position="relative" minW="320px">
                        <Input
                            placeholder="Search sales..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            pl="10" bg="white" borderRadius="xl" border="1px solid" borderColor="gray.200"
                            _focus={{ borderColor: 'blue.500', boxShadow: 'sm' }}
                        />
                        <Box position="absolute" left="3" top="50%" transform="translateY(-50%)" color="gray.400">
                            <LuSearch size={18} />
                        </Box>
                    </Box>
                    <Button colorPalette="blue" borderRadius="xl" onClick={() => { setEditingSale(null); setIsCreateOpen(true); }} gap={2} px={6} boxShadow="sm">
                        <LuPlus /> New Sale
                    </Button>
                </HStack>
            </Stack>

            <Grid templateColumns={{ base: '1fr', md: 'repeat(3, 1fr)' }} gap={6} mb={8}>
                {[
                    { label: 'Deals In Progress', val: stats.active, icon: LuTrendingUp, color: 'blue' },
                    { label: 'Awaiting Start', val: stats.pending, icon: LuClock, color: 'orange' },
                    { label: 'Completed Today', val: stats.completedToday, icon: LuCircleCheck, color: 'green' },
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

            <Tabs.Root value={activeTab} onValueChange={(e) => setActiveTab(e.value)} variant="subtle" mb={4}>
                <Tabs.List bg="gray.100/50" p={1} borderRadius="xl">
                    <Tabs.Trigger value="All" borderRadius="lg">All Deals</Tabs.Trigger>
                    <Tabs.Trigger value="InProgress" borderRadius="lg">In Progress</Tabs.Trigger>
                    <Tabs.Trigger value="Scheduled" borderRadius="lg">Scheduled</Tabs.Trigger>
                    <Tabs.Trigger value="Completed" borderRadius="lg">Completed</Tabs.Trigger>
                    <Tabs.Trigger value="Cancelled" borderRadius="lg">Cancelled</Tabs.Trigger>
                </Tabs.List>
            </Tabs.Root>

            <Box bg="white" borderRadius="2xl" border="1px solid" borderColor="gray.200" boxShadow="sm" overflow="hidden">
                <Table.Root variant="line" size="lg" interactive>
                    <Table.Header bg="gray.50/80">
                        <Table.Row>
                            <Table.ColumnHeader onClick={() => handleSort('createdAt')} cursor="pointer">
                                <HStack gap={2}>Created <SortIcon column="createdAt" /></HStack>
                            </Table.ColumnHeader>
                            <Table.ColumnHeader onClick={() => handleSort('saleNumber')} cursor="pointer">
                                <HStack gap={2}>Sale ID <SortIcon column="saleNumber" /></HStack>
                            </Table.ColumnHeader>
                            <Table.ColumnHeader onClick={() => handleSort('customerName')} cursor="pointer">
                                <HStack gap={2}>Customer <SortIcon column="customerName" /></HStack>
                            </Table.ColumnHeader>
                            <Table.ColumnHeader>Details</Table.ColumnHeader>
                            <Table.ColumnHeader onClick={() => handleSort('priority')} cursor="pointer">
                                <HStack gap={2}>Priority <SortIcon column="priority" /></HStack>
                            </Table.ColumnHeader>
                            <Table.ColumnHeader onClick={() => handleSort('status')} cursor="pointer">
                                <HStack gap={2}>Status <SortIcon column="status" /></HStack>
                            </Table.ColumnHeader>
                            <Table.ColumnHeader textAlign="right">Actions</Table.ColumnHeader>
                        </Table.Row>
                    </Table.Header>
                    <Table.Body>
                        {processedSales.map((sale) => (
                            <Table.Row key={sale.id} _hover={{ bg: "blue.50/30" }} transition="background 0.2s">
                                <Table.Cell fontSize="sm" color="gray.500">
                                    {new Date(sale.createdAt).toLocaleDateString()}
                                </Table.Cell>
                                <Table.Cell>
                                    <Badge variant="surface" colorPalette="gray" fontFamily="mono" fontSize="xs">
                                        {sale.saleNumber}
                                    </Badge>
                                </Table.Cell>
                                <Table.Cell fontWeight="bold" color="gray.800">{sale.customerName}</Table.Cell>
                                <Table.Cell>
                                    <Stack gap="0">
                                        <Text fontWeight="semibold" fontSize="sm" color="gray.700" lineClamp={1}>{sale.title}</Text>
                                        <Text fontSize="xs" color="gray.500" lineClamp={1}>{sale.description}</Text>
                                    </Stack>
                                </Table.Cell>
                                <Table.Cell>
                                    <Badge colorPalette={getPriorityColor(sale.priority)} variant="subtle" borderRadius="md">
                                        {sale.priority}
                                    </Badge>
                                </Table.Cell>
                                <Table.Cell>
                                    <Badge
                                        variant="solid" borderRadius="full" px={3}
                                        colorPalette={
                                            sale.status === 'Completed' ? 'green' :
                                                sale.status === 'InProgress' ? 'blue' :
                                                    sale.status === 'Cancelled' ? 'red' : 'gray'
                                        }
                                    >
                                        {sale.status}
                                    </Badge>
                                </Table.Cell>
                                <Table.Cell textAlign="right">
                                    <HStack justify="flex-end" gap={2}>
                                        <IconButton
                                            size="sm" variant="ghost" color="gray.400" _hover={{ color: "blue.600", bg: "blue.50" }}
                                            onClick={() => setViewingSale(sale)} aria-label="View"
                                        >
                                            <LuEye size={18} />
                                        </IconButton>

                                        {sale.status === 'Scheduled' && (
                                            <>
                                                <IconButton
                                                    size="sm" variant="ghost" color="gray.400"
                                                    onClick={() => { setEditingSale(sale); setIsCreateOpen(true); }} aria-label="Edit"
                                                >
                                                    <LuPencil size={18} />
                                                </IconButton>
                                                <IconButton
                                                    size="sm" colorPalette="blue" variant="subtle"
                                                    onClick={() => startSale(sale.id)} aria-label="Start"
                                                >
                                                    <LuPlay size={16} />
                                                </IconButton>
                                            </>
                                        )}

                                        {sale.status === 'InProgress' && (
                                            <IconButton
                                                size="sm" colorPalette="green" variant="subtle"
                                                onClick={() => completeSale(sale.id, "Sale completed via dashboard.")} aria-label="Complete"
                                            >
                                                <LuCircleCheck size={18} />
                                            </IconButton>
                                        )}

                                        {(sale.status === 'Scheduled' || sale.status === 'InProgress') && (
                                            <IconButton
                                                size="sm" colorPalette="red" variant="ghost"
                                                onClick={() => cancelSale(sale.id)} aria-label="Cancel"
                                            >
                                                <LuCircleOff size={18} />
                                            </IconButton>
                                        )}
                                    </HStack>
                                </Table.Cell>
                            </Table.Row>
                        ))}
                    </Table.Body>
                </Table.Root>
                {processedSales.length === 0 && (
                    <Box py={20} textAlign="center">
                        <Text color="gray.400">No matching sales found in the pipeline.</Text>
                    </Box>
                )}
            </Box>

            <CreateSaleModal open={isCreateOpen} onClose={() => setIsCreateOpen(false)} editData={editingSale} />
            <ViewSaleModal sale={viewingSale} onClose={() => setViewingSale(null)} />
        </Box>
    );
};