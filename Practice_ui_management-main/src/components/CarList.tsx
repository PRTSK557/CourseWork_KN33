import { Table, Badge, Button, Box, Heading, Spinner } from '@chakra-ui/react';
import { useEffect } from 'react';
import { useCarStore } from '../store/useCarStore';
import { CarStatusValues } from '../types/car';
import { toaster } from "./ui/toaster";

export const CarList = () => {
  const { cars, isLoading, fetchCars, updateStatus } = useCarStore();

  useEffect(() => {
    fetchCars();
  }, [fetchCars]);

  const handleReserve = async (id: string) => {
    await updateStatus(id, CarStatusValues.Reserved);
    toaster.create({
      title: "Vehicle Reserved",
      description: "The car status has been updated successfully.",
      type: "success",
    });
  };

  if (isLoading) return <Spinner size="xl" display="block" mx="auto" mt={10} />;

  return (
    <Box overflowX="auto" p={4}>
      <Heading size="md" mb={4}>Vehicle Inventory</Heading>
      <Table.Root variant="line">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader>Vehicle</Table.ColumnHeader>
            <Table.ColumnHeader>Year</Table.ColumnHeader>
            <Table.ColumnHeader>VIN</Table.ColumnHeader>
            <Table.ColumnHeader>Price</Table.ColumnHeader>
            <Table.ColumnHeader>Status</Table.ColumnHeader>
            <Table.ColumnHeader>Actions</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {cars.map((car) => (
            <Table.Row key={car.id}>
              <Table.Cell fontWeight="medium">
                {car.make} {car.model}
              </Table.Cell>
              <Table.Cell>
                {new Date(car.year).getFullYear()}
              </Table.Cell>
              <Table.Cell fontSize="xs" fontFamily="mono">{car.vinNumber}</Table.Cell>
              <Table.Cell>${car.price.toLocaleString()}</Table.Cell>
              <Table.Cell>
                <Badge colorPalette={car.status === 'Available' ? 'green' : 'orange'}>
                  {car.status}
                </Badge>
              </Table.Cell>
              <Table.Cell>
                {car.status === 'Available' && (
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => handleReserve(car.id)}
                  >
                    Reserve
                  </Button>
                )}
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </Box>
  );
};