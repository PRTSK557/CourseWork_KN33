import { useEffect, useState } from 'react';
import {
    Button,
    DialogBackdrop,
    DialogBody,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogRoot,
    DialogPositioner, // Додано для центрування
    Grid,
    GridItem,
    Input,
    NativeSelect,
    Portal,
    Stack,
    Text,
    Image,
} from '@chakra-ui/react';
import { useCarStore } from '../../store/useCarStore'; // Виправлено шлях (два рівні вгору)
import { toaster } from '../ui/toaster';                // Виправлено шлях (один рівень вгору)
import type { Car, CarStatus } from '../../types/car';   // Виправлено шлях (два рівні вгору)
import type { ApiErrorDetails } from '../../utils/apiError';
import { resolveAssetUrl } from '../../utils/assetUrl';

interface Props {
    car: Car | null;
    onClose: () => void;
}

export function CarEditModal({ car, onClose }: Props) {
    const { updateCar, updateStatus } = useCarStore();
    const [make, setMake] = useState('');
    const [model, setModel] = useState('');
    const [color, setColor] = useState('');
    const [price, setPrice] = useState(0);
    const [status, setStatus] = useState<CarStatus>('Available');
    const [removeImage, setRemoveImage] = useState(false);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (!car) {
            return;
        }

        setMake(car.make);
        setModel(car.model);
        setColor(car.color);
        setPrice(car.price);
        setStatus(car.status);
        setRemoveImage(false);
        setImageFile(null);
    }, [car]);

    const handleSubmit = async () => {
        if (!car) {
            return;
        }

        setIsSubmitting(true);
        try {
            await updateCar(car.id, {
                make,
                model,
                color,
                price: Number(price),
                removeImage,
                image: imageFile,
            });

            if (status !== car.status) {
                await updateStatus(car.id, status);
            }

            toaster.create({ title: 'Vehicle updated successfully', type: 'success' });
            onClose();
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

    if (!car) {
        return null;
    }

    const previewUrl = imageFile
        ? URL.createObjectURL(imageFile)
        : removeImage
            ? null
            : resolveAssetUrl(car.imageUrl);

    return (
        <DialogRoot open={!!car} onOpenChange={(details) => !details.open && onClose()} size="lg">
            <Portal>
                <DialogBackdrop />
                {/* Позиціонер з Flex-вирівнюванням для центрування вікна */}
                <DialogPositioner display="flex" alignItems="center" justifyContent="center" minH="100vh" p={4}>
                    <DialogContent borderRadius="2xl" maxW="600px" width="full">
                        <DialogHeader fontWeight="bold" borderBottomWidth="1px" pb={3}>
                            Edit Vehicle: {car.make} {car.model}
                        </DialogHeader>
                        <DialogBody py={5}>
                            <Stack gap={5}>
                                <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap={4}>
                                    <GridItem>
                                        <Field label="Make">
                                            <Input value={make} onChange={(e) => setMake(e.target.value)} />
                                        </Field>
                                    </GridItem>
                                    <GridItem>
                                        <Field label="Model">
                                            <Input value={model} onChange={(e) => setModel(e.target.value)} />
                                        </Field>
                                    </GridItem>
                                    <GridItem>
                                        <Field label="Color">
                                            <Input value={color} onChange={(e) => setColor(e.target.value)} />
                                        </Field>
                                    </GridItem>
                                    <GridItem>
                                        <Field label="Price ($)">
                                            <Input
                                                type="number"
                                                value={price}
                                                onChange={(e) => setPrice(Number(e.target.value))}
                                            />
                                        </Field>
                                    </GridItem>
                                </Grid>

                                <Field label="Inventory Status">
                                    <NativeSelect.Root>
                                        <NativeSelect.Field
                                            value={status}
                                            onChange={(e) => setStatus(e.target.value as CarStatus)}
                                        >
                                            <option value="Available">Available</option>
                                            <option value="UnderModification">Under Modification</option>
                                            <option value="Reserved">Reserved</option>
                                            <option value="Sold">Sold</option>
                                        </NativeSelect.Field>
                                    </NativeSelect.Root>
                                </Field>

                                <Field label="Vehicle image">
                                    {previewUrl && (
                                        <Image
                                            src={previewUrl}
                                            alt="Preview"
                                            maxH="160px"
                                            w="full"
                                            objectFit="cover"
                                            borderRadius="xl"
                                            mb={3}
                                        />
                                    )}
                                    <Input
                                        type="file"
                                        accept="image/*"
                                        p={1}
                                        onChange={(e) => {
                                            setImageFile(e.target.files?.[0] ?? null);
                                            setRemoveImage(false);
                                        }}
                                    />
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        mt={2}
                                        width="fit-content"
                                        onClick={() => {
                                            setImageFile(null);
                                            setRemoveImage(true);
                                        }}
                                    >
                                        Remove current image
                                    </Button>
                                </Field>
                            </Stack>
                        </DialogBody>
                        <DialogFooter borderTopWidth="1px" pt={3}>
                            <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
                                Cancel
                            </Button>
                            <Button colorPalette="blue" onClick={handleSubmit} loading={isSubmitting}>
                                Update Vehicle
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </DialogPositioner>
            </Portal>
        </DialogRoot>
    );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <Stack gap={1}>
            <Text fontSize="sm" fontWeight="semibold">
                {label}
            </Text>
            {children}
        </Stack>
    );
}