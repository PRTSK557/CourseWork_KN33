import {
    DialogRoot,
    DialogContent,
    DialogHeader,
    DialogBody,
    DialogTitle,
    DialogCloseTrigger,
    DialogBackdrop,
    DialogPositioner,
    Stack,
    Box,
    Text,
    HStack,
    Badge,
    Grid,
    Heading,
    Separator,
    Portal,
} from "@chakra-ui/react";
import { LuCar, LuUser, LuDollarSign } from "react-icons/lu";
import type { Car } from "../../types/car";

interface Props {
    car: Car | null;
    open: boolean;
    onClose: () => void;
}

export const CarDetailModal = ({ car, open, onClose }: Props) => {
    if (!car) return null;

    return (
        <DialogRoot
            open={open}
            onOpenChange={(details) => { if (!details.open) onClose(); }}
            size="lg"
        >
            <Portal>
                <DialogBackdrop />
                <DialogPositioner>
                    <DialogContent
                        borderRadius="2xl"
                        bg="white"
                        boxShadow="2xl"
                        width="95vw"
                        maxW="500px"
                    >
                        <DialogHeader bg="gray.50" borderBottom="1px solid" borderColor="gray.100" py={6} px={6}>
                            <HStack justify="space-between" width="full">
                                <Stack gap={0}>
                                    <DialogTitle fontSize="2xl">{car.make} {car.model}</DialogTitle>
                                    <Text fontSize="sm" color="gray.500" fontFamily="mono">{car.vinNumber}</Text>
                                </Stack>
                                <Badge
                                    size="lg"
                                    variant="solid"
                                    colorPalette={
                                        car.status === 'Available' ? 'green' :
                                            car.status === 'Sold' ? 'red' : 'blue'
                                    }
                                >
                                    {car.status}
                                </Badge>
                            </HStack>
                        </DialogHeader>

                        <DialogBody p={8}>
                            <Stack gap={8}>
                                <Box>
                                    <HStack gap={2} mb={4} color="blue.600">
                                        <LuCar />
                                        <Heading size="sm" textTransform="uppercase">Specifications</Heading>
                                    </HStack>
                                    <Grid templateColumns="repeat(2, 1fr)" gap={6}>
                                        <DetailItem label="Year" value={car.year ? new Date(car.year).getFullYear().toString() : 'N/A'} />
                                        <DetailItem label="Price" value={`$${car.price.toLocaleString()}`} isBold />
                                        <DetailItem label="Color" value={car.color || 'N/A'} />
                                        <DetailItem label="Status" value={car.status} />
                                    </Grid>
                                </Box>

                                <Separator />

                                <Box>
                                    <HStack gap={2} mb={4} color="green.600">
                                        <LuUser />
                                        <Heading size="sm" textTransform="uppercase">Ownership Info</Heading>
                                    </HStack>

                                    {car.ownerName ? (
                                        <Stack bg="green.50" p={4} borderRadius="xl" border="1px solid" borderColor="green.100">
                                            <Text fontWeight="bold" color="gray.800" fontSize="lg">{car.ownerName}</Text>
                                            <HStack fontSize="sm" color="green.700">
                                                <LuDollarSign size={14} />
                                                <Text fontWeight="medium">
                                                    Sold on: {car.saleDate ? new Date(car.saleDate).toLocaleDateString() : "Date not recorded"}
                                                </Text>
                                            </HStack>
                                        </Stack>
                                    ) : (
                                        <Box p={4} borderRadius="xl" border="1px dashed" borderColor="gray.300" textAlign="center">
                                            <Text color="gray.500" fontSize="sm" fontStyle="italic">
                                                Inventory Vehicle (No current owner)
                                            </Text>
                                        </Box>
                                    )}
                                </Box>
                            </Stack>
                        </DialogBody>
                        <DialogCloseTrigger />
                    </DialogContent>
                </DialogPositioner>
            </Portal>
        </DialogRoot>
    );
};

const DetailItem = ({ label, value, isBold }: { label: string; value: string; isBold?: boolean }) => (
    <Stack gap={0}>
        <Text fontSize="xs" color="gray.400" textTransform="uppercase" fontWeight="bold">{label}</Text>
        <Text fontSize="md" fontWeight={isBold ? "bold" : "medium"} color="gray.800">{value}</Text>
    </Stack>
);