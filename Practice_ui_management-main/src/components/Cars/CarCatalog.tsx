import {
    Badge,
    Box,
    Button,
    Card,
    Grid,
    Heading,
    HStack,
    IconButton,
    Input,
    SimpleGrid,
    Spinner,
    Stack,
    Text,
    Image,
} from '@chakra-ui/react';
import {
    LuCar,
    LuDollarSign,
    LuEye,
    LuPencil,
    LuPlus,
    LuSearch,
    LuWrench,
} from 'react-icons/lu';
import { useEffect, useMemo, useState } from 'react';
import { useCarStore } from '../../store/useCarStore';
import { useAuthStore } from '../../store/useAuthStore';
import { AddCarModal } from "../AddCarModal";
import { CarDetailModal } from "../CarDetailModal"; // Має бути дві крапки!
import { EditCarModal } from "../EditCarModal";   // Виправлено шлях: вийшли з папки Cars в components
import type { Car } from '../../types/car';
import { resolveAssetUrl } from '../../utils/assetUrl';

type SortConfig = {
    key: keyof Car | 'makeModel';
    direction: 'asc' | 'desc' | null;
};

export function CarCatalog() {
    const { cars, isLoading, fetchCars } = useCarStore();
    const canManage = useAuthStore((s) => s.canManageInventory());

    const [isAdding, setIsAdding] = useState(false);
    const [editingCar, setEditingCar] = useState<Car | null>(null);
    const [viewingCar, setViewingCar] = useState<Car | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortConfig, setSortConfig] = useState<SortConfig>({
        key: 'makeModel',
        direction: null,
    });

    useEffect(() => {
        void fetchCars();
    }, [fetchCars]);

    const requestSort = (key: SortConfig['key']) => {
        let direction: SortConfig['direction'] = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const processedCars = useMemo(() => {
        const filtered = cars.filter((car) => {
            const searchString =
                `${car.make} ${car.model} ${car.vinNumber} ${car.status} ${car.aiSummary ?? ''}`.toLowerCase();
            return searchString.includes(searchQuery.toLowerCase());
        });

        if (!sortConfig.direction) {
            return filtered;
        }

        return [...filtered].sort((a, b) => {
            let aValue: string | number = '';
            let bValue: string | number = '';

            if (sortConfig.key === 'makeModel') {
                aValue = `${a.make} ${a.model}`.toLowerCase();
                bValue = `${b.make} ${b.model}`.toLowerCase();
            } else {
                aValue = (a[sortConfig.key] as string | number) ?? '';
                bValue = (b[sortConfig.key] as string | number) ?? '';
            }

            if (aValue < bValue) {
                return sortConfig.direction === 'asc' ? -1 : 1;
            }
            if (aValue > bValue) {
                return sortConfig.direction === 'asc' ? 1 : -1;
            }
            return 0;
        });
    }, [cars, searchQuery, sortConfig]);

    const stats = useMemo(
        () => ({
            total: cars.length,
            available: cars.filter((c) => c.status === 'Available').length,
            workshop: cars.filter((c) => c.status === 'UnderModification').length,
        }),
        [cars]
    );

    if (isLoading && cars.length === 0) {
        return (
            <Box display="flex" justifyContent="center" py={20}>
                <Spinner size="xl" color="blue.600" />
            </Box>
        );
    }

    return (
        <Box>
            <Stack
                direction={{ base: 'column', lg: 'row' }}
                justify="space-between"
                align={{ lg: 'flex-end' }}
                mb={8}
                gap={6}
            >
                <Box>
                    <Badge colorPalette="blue" variant="subtle" mb={2}>
                        Inventory Dashboard
                    </Badge>
                    <Heading size="2xl">Vehicle Management</Heading>
                    <Text color="gray.500">Browse AI summaries, images, and fleet status.</Text>
                </Box>

                <HStack gap={3}>
                    <Box position="relative" minW="280px">
                        <Input
                            placeholder="Search make, model, VIN..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            pl={10}
                        />
                        <Box position="absolute" left={3} top="50%" transform="translateY(-50%)" color="gray.400">
                            <LuSearch size={18} />
                        </Box>
                    </Box>

                    <Button variant="outline" size="sm" onClick={() => requestSort('price')}>
                        Sort Price {sortConfig.key === 'price' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                    </Button>

                    {canManage && (
                        <Button colorPalette="blue" onClick={() => setIsAdding(true)}>
                            <LuPlus /> Add Vehicle
                        </Button>
                    )}
                </HStack>
            </Stack>

            <Grid templateColumns={{ base: '1fr', md: 'repeat(3, 1fr)' }} gap={6} mb={8}>
                {[
                    { label: 'Total Stock', val: stats.total, icon: LuCar, color: 'blue' },
                    { label: 'Ready for Sale', val: stats.available, icon: LuDollarSign, color: 'green' },
                    { label: 'In Workshop', val: stats.workshop, icon: LuWrench, color: 'purple' },
                ].map((stat) => (
                    <Card.Root key={stat.label} borderRadius="2xl">
                        <Card.Body>
                            <HStack gap={4}>
                                <Box p={3} borderRadius="xl" bg={`${stat.color}.50`} color={`${stat.color}.600`}>
                                    <stat.icon size={22} />
                                </Box>
                                <Box>
                                    <Text fontSize="sm" color="gray.500">
                                        {stat.label}
                                    </Text>
                                    <Text fontSize="2xl" fontWeight="bold">
                                        {stat.val}
                                    </Text>
                                </Box>
                            </HStack>
                        </Card.Body>
                    </Card.Root>
                ))}
            </Grid>

            {/* КАРТКОВА СІТКА */}
            <SimpleGrid columns={{ base: 1, sm: 2, md: 3, lg: 4 }} gap={6}>
                {processedCars.map((car) => (
                    <Box
                        key={car.id}
                        bg="white"
                        borderRadius="xl"
                        borderWidth="1px"
                        borderColor="gray.200"
                        boxShadow="sm"
                        overflow="hidden"
                        position="relative"
                        display="flex"
                        flexDirection="column"
                        transition="all 0.2s"
                        _hover={{ boxShadow: 'md', transform: 'translateY(-2px)' }}
                    >
                        {/* Статус-бейдж */}
                        <Box position="absolute" top={3} left={3} zIndex={2}>
                            <Badge
                                colorPalette={
                                    car.status === 'Available'
                                        ? 'green'
                                        : car.status === 'Sold'
                                            ? 'red'
                                            : 'purple'
                                }
                                variant="solid"
                                px={2}
                                py={0.5}
                                borderRadius="md"
                                textTransform="uppercase"
                                fontWeight="bold"
                                fontSize="xs"
                            >
                                {car.status === 'Available' ? 'В Наявності' : car.status}
                            </Badge>
                        </Box>

                        {/* Картинка машини з утилітою resolveAssetUrl */}
                        <Box bg="gray.100" pt="56.25%" position="relative" overflow="hidden">
                            <Image
                                src={resolveAssetUrl(car.imageUrl) || 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=600&auto=format&fit=crop'}
                                alt={`${car.make} ${car.model}`}
                                position="absolute"
                                top={0}
                                left={0}
                                w="100%"
                                h="100%"
                                objectFit="cover"
                            />
                        </Box>

                        {/* Контент картки */}
                        <Stack p={4} gap={2} flex={1} justify="space-between">
                            <Box>
                                <Text fontSize="xs" color="gray.400" fontWeight="semibold" textTransform="uppercase">
                                    {car.year ? new Date(car.year).getFullYear() : 'N/A'} • {car.color}
                                </Text>
                                <Heading size="md" mt={0.5} lineClamp={1}>
                                    {car.make} {car.model}
                                </Heading>
                                <Text fontSize="xs" color="gray.400" fontFamily="mono" mb={2}>
                                    {car.vinNumber}
                                </Text>
                                <Text fontSize="sm" color="gray.600" lineClamp={3} height="60px">
                                    {car.aiSummary ?? 'Опис відсутній. Використовуйте штучний інтелект для генерації аналітики.'}
                                </Text>
                            </Box>

                            <Box mt={4}>
                                <Text fontSize="2xl" fontWeight="black" color="gray.900" mb={3}>
                                    ${car.price.toLocaleString()}
                                </Text>

                                <HStack gap={2}>
                                    <Button
                                        flex={1}
                                        colorPalette="blue"
                                        size="sm"
                                        onClick={() => setViewingCar(car)}
                                    >
                                        <LuEye /> Деталі
                                    </Button>
                                    {canManage && (
                                        <IconButton
                                            size="sm"
                                            variant="outline"
                                            aria-label="Edit"
                                            onClick={() => setEditingCar(car)}
                                        >
                                            <LuPencil />
                                        </IconButton>
                                    )}
                                </HStack>
                            </Box>
                        </Stack>
                    </Box>
                ))}
            </SimpleGrid>

            {/* ================= МОДАЛЬНІ ВІКНА ================= */}
            {viewingCar && (
                <CarDetailModal
                    car={viewingCar}
                    open={viewingCar !== null}
                    onClose={() => setViewingCar(null)}
                />
            )}

            {canManage && editingCar && (
                <EditCarModal
                    car={editingCar}
                    open={editingCar !== null} // Додано цей рядок для виправлення помилки TypeScript
                    onClose={() => {
                        setEditingCar(null);
                        void fetchCars();
                    }}
                />
            )}

            {isAdding && (
                <AddCarModal
                    open={isAdding}
                    onClose={() => {
                        setIsAdding(false);
                        void fetchCars();
                    }}
                />
            )}
        </Box>
    );
}