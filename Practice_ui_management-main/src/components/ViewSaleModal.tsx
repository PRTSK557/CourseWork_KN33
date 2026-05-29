import {
  DialogRoot, DialogContent, DialogHeader, DialogBody, DialogFooter,
  DialogBackdrop, Button, Stack, Text, Badge, Portal, Box, Separator, Grid, GridItem
} from "@chakra-ui/react";
import { useCarStore } from '../store/useCarStore';
import type { CarSale } from '../types/carSale';

interface Props {
  sale: CarSale | null;
  onClose: () => void;
}

export const ViewSaleModal = ({ sale, onClose }: Props) => {
  const { cars } = useCarStore();
  if (!sale) return null;

  const associatedCar = cars.find(c => c.id === sale.carId);

  const getPriorityColor = (p: string) => {
    switch(p) {
      case 'Urgent': return 'red';
      case 'High': return 'orange';
      case 'Medium': return 'blue';
      default: return 'gray';
    }
  };

  return (
    <DialogRoot open={!!sale} onOpenChange={(details) => !details.open && onClose()} size="lg">
      <Portal>
        <DialogBackdrop />
        <DialogContent position="fixed" top="50%" left="50%" transform="translate(-50%, -50%)" bg="white" p={2}>
          <DialogHeader borderBottomWidth="1px" pb={4}>
            <Stack direction="row" justify="space-between" align="center" width="100%">
              <Box>
                <Text fontSize="xl" fontWeight="bold">Sale Details</Text>
                <Text fontSize="sm" color="gray.500">{sale.saleNumber}</Text>
              </Box>
              <Badge colorPalette={getPriorityColor(sale.priority)} size="lg">
                {sale.priority} Priority
              </Badge>
            </Stack>
          </DialogHeader>

          <DialogBody py={6}>
            <Stack gap={6}>
              <Box p={4} bg="blue.50" borderRadius="lg" border="1px solid" borderColor="blue.100">
                <Text fontSize="xs" fontWeight="bold" color="blue.600" textTransform="uppercase" mb={2}>Vehicle Information</Text>
                {associatedCar ? (
                  <Grid templateColumns="repeat(3, 1fr)" gap={4}>
                    <GridItem>
                      <Text fontSize="xs" color="gray.500">Make & Model</Text>
                      <Text fontWeight="bold">{associatedCar.make} {associatedCar.model}</Text>
                    </GridItem>
                    <GridItem>
                      <Text fontSize="xs" color="gray.500">Year</Text>
                      <Text fontWeight="bold">{new Date(associatedCar.year).getFullYear()}</Text>
                    </GridItem>
                    <GridItem>
                      <Text fontSize="xs" color="gray.500">VIN</Text>
                      <Text fontWeight="bold" fontSize="xs" fontFamily="mono">{associatedCar.vinNumber}</Text>
                    </GridItem>
                  </Grid>
                ) : (
                  <Text color="gray.500" fontSize="sm italic">No linked vehicle data available</Text>
                )}
              </Box>

              <Grid templateColumns="repeat(2, 1fr)" gap={6}>
                <GridItem colSpan={2}>
                   <Text fontSize="xs" fontWeight="bold" color="gray.400" textTransform="uppercase">Title</Text>
                   <Text fontSize="lg" fontWeight="semibold">{sale.title}</Text>
                </GridItem>
                <GridItem>
                  <Text fontSize="xs" fontWeight="bold" color="gray.400" textTransform="uppercase">Customer</Text>
                  <Text fontWeight="medium">{sale.customerName}</Text>
                </GridItem>
                <GridItem>
                  <Text fontSize="xs" fontWeight="bold" color="gray.400" textTransform="uppercase">Status</Text>
                  <Badge colorPalette={sale.status === 'Completed' ? 'green' : 'blue'}>{sale.status}</Badge>
                </GridItem>
                <GridItem colSpan={2}><Separator /></GridItem>
                <GridItem colSpan={2}>
                  <Text fontSize="xs" fontWeight="bold" color="gray.400" textTransform="uppercase" mb={1}>Description</Text>
                  <Box p={3} bg="gray.50" borderRadius="md" borderLeft="4px solid" borderColor="blue.400">
                    <Text whiteSpace="pre-wrap">{sale.description || "No description."}</Text>
                  </Box>
                </GridItem>
                {sale.status === 'Completed' && (
                  <GridItem colSpan={2}>
                    <Text fontSize="xs" fontWeight="bold" color="green.600" textTransform="uppercase" mb={1}>Completion Notes</Text>
                    <Box p={3} bg="green.50" borderRadius="md">
                      <Text>{sale.completionNotes || "None."}</Text>
                    </Box>
                  </GridItem>
                )}
              </Grid>
            </Stack>
          </DialogBody>

          <DialogFooter borderTopWidth="1px" pt={4}>
            <Button onClick={onClose} variant="subtle">Close</Button>
          </DialogFooter>
        </DialogContent>
      </Portal>
    </DialogRoot>
  );
};