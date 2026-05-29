import {
    Badge,
    Box,
    Button,
    DialogBackdrop,
    DialogBody,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogRoot,
    DialogTitle,
    HStack,
    Input,
    NativeSelect,
    Spinner,
    Stack,
    Checkbox,
    Text,
    Textarea,
    SimpleGrid,
    Heading,
    Image,
} from '@chakra-ui/react';
import { useEffect, useMemo, useState } from 'react';
import { LuPlus, LuTrash2, LuPencil } from 'react-icons/lu';
import { useCarPartStore } from '../../store/useCarPartStore';
import { useCarStore } from '../../store/useCarStore';
import { useAuthStore } from '../../store/useAuthStore';
import { toaster } from '../ui/toaster';
import { resolveAssetUrl } from '../../utils/assetUrl'; // ІМПОРТ ДОДАНО
import type { CarPart, PartTrackingStatus } from '../../types/carPart';
import type { ApiErrorDetails } from '../../utils/apiError';

const TRACKING_STATUSES: PartTrackingStatus[] = [
    'Ordered',
    'InStock',
    'Installed',
    'Returned',
];

const DEFAULT_FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?q=80&w=600&auto=format&fit=crop';

export function CarPartsManager() {
    const { parts, isLoading, fetchParts, createPart, updatePart, deletePart } = useCarPartStore();
    const { cars, fetchCars } = useCarStore();
    const canManage = useAuthStore((s) => s.canManageInventory());

    const [filterCarId, setFilterCarId] = useState('');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingPart, setEditingPart] = useState<CarPart | null>(null);

    useEffect(() => {
        void fetchCars();
    }, [fetchCars]);

    useEffect(() => {
        void fetchParts(filterCarId || undefined);
    }, [filterCarId, fetchParts]);

    const filteredParts = useMemo(() => parts, [parts]);

    const handleDelete = async (part: CarPart) => {
        try {
            await deletePart(part.id);
            toaster.create({ title: 'Part deleted', type: 'success' });
            await fetchParts(filterCarId || undefined);
        } catch (error) {
            const apiError = error as ApiErrorDetails;
            toaster.create({
                title: apiError.title ?? 'Delete failed',
                description: apiError.message,
                type: 'error',
            });
        }
    };

    return (
        <Box p={4}>
            <Stack direction={{ base: 'column', md: 'row' }} justify="space-between" mb={6} gap={4}>
                <Box>
                    <Text fontSize="2xl" fontWeight="bold">
                        Car Parts Catalog
                    </Text>
                    <Text color="gray.500">Track parts, costs, and Gemini descriptions.</Text>
                </Box>
                <HStack>
                    <NativeSelect.Root width="220px">
                        <NativeSelect.Field
                            value={filterCarId}
                            onChange={(e) => setFilterCarId(e.target.value)}
                        >
                            <option value="">All vehicles</option>
                            {cars.map((car) => (
                                <option key={car.id} value={car.id}>
                                    {car.make} {car.model}
                                </option>
                            ))}
                        </NativeSelect.Field>
                    </NativeSelect.Root>
                    {canManage && (
                        <Button
                            colorPalette="blue"
                            onClick={() => {
                                setEditingPart(null);
                                setDialogOpen(true);
                            }}
                        >
                            <LuPlus /> Add Part
                        </Button>
                    )}
                </HStack>
            </Stack>

            {isLoading ? (
                <Box display="flex" justifyContent="center" py={10}>
                    <Spinner size="lg" color="blue.500" />
                </Box>
            ) : (
                <SimpleGrid columns={{ base: 1, sm: 2, md: 3, lg: 4 }} gap={6}>
                    {filteredParts.map((part) => (
                        <CarPartCard
                            key={part.id}
                            part={part}
                            cars={cars}
                            canManage={canManage}
                            onEdit={(p) => {
                                setEditingPart(p);
                                setDialogOpen(true);
                            }}
                            onDelete={(p) => void handleDelete(p)}
                        />
                    ))}
                </SimpleGrid>
            )}

            <CarPartFormDialog
                open={dialogOpen}
                cars={cars}
                part={editingPart}
                defaultCarId={filterCarId}
                onClose={() => setDialogOpen(false)}
                onSaved={async () => {
                    setDialogOpen(false);
                    await fetchParts(filterCarId || undefined);
                }}
                onCreate={createPart}
                onUpdate={updatePart}
            />
        </Box>
    );
}

interface CarPartCardProps {
    part: CarPart;
    cars: { id: string; make: string; model: string }[];
    canManage: boolean;
    onEdit: (part: CarPart) => void;
    onDelete: (part: CarPart) => void;
}

function CarPartCard({ part, cars, canManage, onEdit, onDelete }: CarPartCardProps) {
    const car = cars.find((c) => c.id === part.carId);

    return (
        <Box
            bg="white"
            borderRadius="xl"
            borderWidth="1px"
            borderColor="gray.200"
            boxShadow="sm"
            overflow="hidden"
            display="flex"
            flexDirection="column"
            transition="all 0.2s"
            _hover={{ boxShadow: 'md' }}
        >
            <Box bg="gray.100" w="100%" h="200px" position="relative" overflow="hidden" borderBottomWidth="1px">
                <Box position="absolute" top={3} left={3} zIndex={2}>
                    <Badge variant="solid" colorPalette="blue" px={2} py={0.5} borderRadius="md">
                        {part.trackingStatus}
                    </Badge>
                </Box>

                {/* ВИПРАВЛЕНО: Використовуємо глобальну утиліту замість локального useMemo */}
                <Image
                    src={resolveAssetUrl(part.imageUrl) || DEFAULT_FALLBACK_IMAGE}
                    alt={part.name}
                    w="100%"
                    h="100%"
                    objectFit="cover"
                />
            </Box>

            <Stack p={4} gap={2} flex={1} justify="space-between">
                <Box>
                    <Heading size="sm" lineClamp={1} fontWeight="bold" color="gray.800">
                        {part.name}
                    </Heading>

                    <Text fontSize="xs" color="blue.600" fontWeight="medium" mt={0.5}>
                        {car ? `🚘 ${car.make} ${car.model}` : 'Unknown Car'}
                    </Text>

                    <Text fontSize="xs" color="gray.400" fontFamily="mono" mt={1}>
                        Code: {part.partNumber}
                    </Text>

                    <Text fontSize="sm" color="gray.600" lineClamp={2} mt={2} height="40px">
                        {part.description || 'Немає опису.'}
                    </Text>
                </Box>

                <Box mt={3}>
                    <Text fontSize="xl" fontWeight="black" color="gray.900" mb={3}>
                        ${part.cost.toLocaleString()}
                    </Text>

                    {canManage && (
                        <HStack gap={2}>
                            <Button
                                flex={1}
                                size="sm"
                                variant="outline"
                                onClick={() => onEdit(part)}
                            >
                                <LuPencil size={14} /> Edit
                            </Button>
                            <Button
                                size="sm"
                                colorPalette="red"
                                variant="ghost"
                                onClick={() => onDelete(part)}
                            >
                                <LuTrash2 />
                            </Button>
                        </HStack>
                    )}
                </Box>
            </Stack>
        </Box>
    );
}

function CarPartFormDialog({
    open,
    cars,
    part,
    defaultCarId,
    onClose,
    onSaved,
    onCreate,
    onUpdate,
}: {
    open: boolean;
    cars: { id: string; make: string; model: string }[];
    part: CarPart | null;
    defaultCarId: string;
    onClose: () => void;
    onSaved: () => Promise<void>;
    onCreate: ReturnType<typeof useCarPartStore.getState>['createPart'];
    onUpdate: ReturnType<typeof useCarPartStore.getState>['updatePart'];
}) {
    const [carId, setCarId] = useState(defaultCarId || cars[0]?.id || '');
    const [name, setName] = useState('');
    const [partNumber, setPartNumber] = useState('');
    const [cost, setCost] = useState(0);
    const [description, setDescription] = useState('');
    const [trackingStatus, setTrackingStatus] = useState<PartTrackingStatus>('Ordered');
    const [generateAiSummary, setGenerateAiSummary] = useState(false);
    const [removeImage, setRemoveImage] = useState(false);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (!open) return;
        if (part) {
            setCarId(part.carId);
            setName(part.name);
            setPartNumber(part.partNumber);
            setCost(part.cost);
            setDescription(part.description);
            setTrackingStatus(part.trackingStatus);
        } else {
            setCarId(defaultCarId || cars[0]?.id || '');
            setName('');
            setPartNumber('');
            setCost(0);
            setDescription('');
            setTrackingStatus('Ordered');
        }
        setGenerateAiSummary(false);
        setRemoveImage(false);
        setImageFile(null);
    }, [open, part, defaultCarId, cars]);

    const handleSubmit = async () => {
        setIsSubmitting(true);
        try {
            if (part) {
                await onUpdate(part.id, {
                    name,
                    description,
                    partNumber,
                    cost: Number(cost),
                    trackingStatus,
                    removeImage,
                    generateAiSummary,
                    image: imageFile,
                });
            } else {
                await onCreate({
                    carId,
                    name,
                    partNumber,
                    cost: Number(cost),
                    trackingStatus,
                    description,
                    generateAiSummary,
                    image: imageFile,
                });
            }
            toaster.create({
                title: part ? 'Part updated' : 'Part created',
                type: 'success',
            });
            await onSaved();
        } catch (error) {
            const apiError = error as ApiErrorDetails;
            toaster.create({
                title: apiError.title ?? 'Save failed',
                description: apiError.message,
                type: 'error',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <DialogRoot
            open={open}
            onOpenChange={(e) => !e.open && onClose()}
            placement="center"
            size="md"
        >
            <DialogBackdrop />

            <DialogContent
                style={{
                    position: 'fixed',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    margin: 0,
                }}
                minW={{ base: "90vw", md: "500px" }}
                maxW="600px"
                borderRadius="xl"
                overflow="hidden"
                bg="white"
                boxShadow="2xl"
            >
                <DialogHeader borderBottomWidth="1px" borderColor="gray.100" py={4}>
                    <DialogTitle fontSize="xl">{part ? 'Edit Car Part' : 'Add Car Part'}</DialogTitle>
                </DialogHeader>

                <DialogBody maxH="60vh" overflowY="scroll" p={5}>
                    <Stack gap={4}>
                        <Field label="Vehicle">
                            <NativeSelect.Root disabled={!!part}>
                                <NativeSelect.Field value={carId} onChange={(e) => setCarId(e.target.value)}>
                                    {cars.map((car) => (
                                        <option key={car.id} value={car.id}>
                                            {car.make} {car.model}
                                        </option>
                                    ))}
                                </NativeSelect.Field>
                            </NativeSelect.Root>
                        </Field>

                        <Field label="Name">
                            <Input value={name} onChange={(e) => setName(e.target.value)} />
                        </Field>

                        <Field label="Part number">
                            <Input value={partNumber} onChange={(e) => setPartNumber(e.target.value)} />
                        </Field>

                        <Field label="Cost ($)">
                            <Input
                                type="number"
                                value={cost}
                                onChange={(e) => setCost(Number(e.target.value))}
                            />
                        </Field>

                        <Field label="Tracking status">
                            <NativeSelect.Root>
                                <NativeSelect.Field
                                    value={trackingStatus}
                                    onChange={(e) => setTrackingStatus(e.target.value as PartTrackingStatus)}
                                >
                                    {TRACKING_STATUSES.map((status) => (
                                        <option key={status} value={status}>
                                            {status}
                                        </option>
                                    ))}
                                </NativeSelect.Field>
                            </NativeSelect.Root>
                        </Field>

                        <Field label="Description">
                            <Textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={4}
                            />
                        </Field>

                        <Checkbox.Root
                            checked={generateAiSummary}
                            onCheckedChange={(e) => setGenerateAiSummary(!!e.checked)}
                        >
                            <Checkbox.HiddenInput />
                            <Checkbox.Control>
                                <Checkbox.Indicator />
                            </Checkbox.Control>
                            <Checkbox.Label fontSize="sm" fontWeight="medium">Generate AI summary (Gemini)</Checkbox.Label>
                        </Checkbox.Root>

                        <Stack gap={2} mt={2} p={3} borderWidth="1px" borderColor="gray.200" borderRadius="lg" bg="gray.50">
                            <Text fontSize="xs" fontWeight="bold" color="gray.500" letterSpacing="wider">IMAGE MANAGEMENT</Text>
                            <Field label={part ? "Replace image" : "Upload image"}>
                                <Input
                                    type="file"
                                    accept="image/*"
                                    p={1}
                                    bg="white"
                                    onChange={(e) => {
                                        setImageFile(e.target.files?.[0] ?? null);
                                        setRemoveImage(false);
                                    }}
                                />
                            </Field>

                            {part && (
                                <Button
                                    size="sm"
                                    variant="outline"
                                    colorPalette="red"
                                    mt={1}
                                    onClick={() => {
                                        setImageFile(null);
                                        setRemoveImage(true);
                                    }}
                                >
                                    Remove Current Image
                                </Button>
                            )}
                        </Stack>
                    </Stack>
                </DialogBody>

                <DialogFooter borderTopWidth="1px" borderColor="gray.100" py={3} px={5} bg="gray.50">
                    <Button variant="ghost" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button colorPalette="blue" loading={isSubmitting} onClick={() => void handleSubmit()}>
                        Save
                    </Button>
                </DialogFooter>
            </DialogContent>
        </DialogRoot>
    );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <Stack gap={1}>
            <Text fontSize="sm" fontWeight="semibold" color="gray.700">
                {label}
            </Text>
            {children}
        </Stack>
    );
}