import {
    Badge,
    Box,
    DialogBackdrop,
    DialogBody,
    DialogCloseTrigger,
    DialogContent,
    DialogHeader,
    DialogRoot,
    DialogTitle,
    DialogPositioner, // Додано імпорт позиціонера
    Grid,
    Heading,
    HStack,
    Image,
    Portal,
    Stack,
    Text,
} from '@chakra-ui/react';
import { LuCar, LuSparkles } from 'react-icons/lu';
import type { Car } from '../../types/car';
import { resolveAssetUrl } from '../../utils/assetUrl';

interface Props {
    car: Car | null;
    open: boolean;
    onClose: () => void;
}

export function CarDetailSheet({ car, open, onClose }: Props) {
    if (!car) {
        return null;
    }

    const imageSrc = resolveAssetUrl(car.imageUrl);

    return (
        <DialogRoot open={open} onOpenChange={(details) => !details.open && onClose()} size="lg">
            <Portal>
                <DialogBackdrop />
                {/* Використовуємо DialogPositioner для вирівнювання строго по центру екрану */}
                <DialogPositioner display="flex" alignItems="center" justifyContent="center" minH="100vh" p={4}>
                    <DialogContent borderRadius="2xl" maxW="560px" width="full">
                        <DialogHeader borderBottomWidth="1px">
                            <HStack justify="space-between" width="full">
                                <Stack gap={0}>
                                    <DialogTitle fontSize="2xl">
                                        {car.make} {car.model}
                                    </DialogTitle>
                                    <Text fontSize="sm" color="gray.500" fontFamily="mono">
                                        {car.vinNumber}
                                    </Text>
                                </Stack>
                                <Badge
                                    colorPalette={
                                        car.status === 'Available'
                                            ? 'green'
                                            : car.status === 'Sold'
                                                ? 'red'
                                                : 'blue'
                                    }
                                >
                                    {car.status}
                                </Badge>
                            </HStack>
                        </DialogHeader>

                        <DialogBody p={6}>
                            <Stack gap={6}>
                                {imageSrc && (
                                    <Image
                                        src={imageSrc}
                                        alt={`${car.make} ${car.model}`}
                                        borderRadius="xl"
                                        maxH="260px"
                                        objectFit="cover"
                                        width="full"
                                    />
                                )}

                                <Box>
                                    <HStack gap={2} mb={3} color="blue.600">
                                        <LuCar />
                                        <Heading size="sm">Specifications</Heading>
                                    </HStack>
                                    <Grid templateColumns="repeat(2, 1fr)" gap={4}>
                                        <DetailItem
                                            label="Year"
                                            value={car.year ? new Date(car.year).getFullYear().toString() : 'N/A'}
                                        />
                                        <DetailItem label="Color" value={car.color} />
                                        <DetailItem label="Price" value={`$${car.price.toLocaleString()}`} isBold />
                                        <DetailItem label="VIN" value={car.vinNumber} />
                                    </Grid>
                                </Box>

                                {car.aiSummary && (
                                    <Box
                                        p={4}
                                        borderRadius="xl"
                                        bg="blue.50"
                                        border="1px solid"
                                        borderColor="blue.100"
                                    >
                                        <HStack gap={2} mb={2} color="blue.700">
                                            <LuSparkles size={16} />
                                            <Heading size="sm">AI Summary</Heading>
                                        </HStack>
                                        <Text fontSize="sm" color="gray.700" lineHeight="tall">
                                            {car.aiSummary}
                                        </Text>
                                    </Box>
                                )}
                            </Stack>
                        </DialogBody>
                        <DialogCloseTrigger />
                    </DialogContent>
                </DialogPositioner>
            </Portal>
        </DialogRoot>
    );
}

function DetailItem({
    label,
    value,
    isBold,
}: {
    label: string;
    value: string;
    isBold?: boolean;
}) {
    return (
        <Stack gap={0}>
            <Text fontSize="xs" color="gray.400" textTransform="uppercase" fontWeight="bold">
                {label}
            </Text>
            <Text fontSize="md" fontWeight={isBold ? 'bold' : 'medium'}>
                {value}
            </Text>
        </Stack>
    );
}