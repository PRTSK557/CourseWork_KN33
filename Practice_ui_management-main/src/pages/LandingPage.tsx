import { 
  Box, Container, Heading, Text, Button, Stack, SimpleGrid, Icon, Flex, Badge, HStack 
} from '@chakra-ui/react';
import { Link } from 'react-router-dom';
import { LuCar, LuShieldCheck, LuWrench, LuArrowRight } from "react-icons/lu";
import { useCarStore } from '../store/useCarStore';
import { useEffect, useMemo } from 'react';

export const LandingPage = () => {
  const { cars, fetchCars } = useCarStore();

  useEffect(() => {
    void fetchCars();
  }, [fetchCars]);

  const latestCar = useMemo(() => {
    if (cars.length === 0) return null;
    return [...cars].reverse()[0]; 
  }, [cars]);

  return (
    <Box bg="white" color="gray.900">
      <Box pt={32} pb={20}>
        <Container maxW="container.xl">
          <Flex direction={{ base: 'column', lg: 'row' }} align="center" gap={12}>
            <Stack gap={8} flex="1">
              <Badge variant="subtle" colorPalette="blue" width="fit-content" px={3} py={1} borderRadius="full">
                System Active • 2026
              </Badge>
              <Heading size="4xl" fontWeight="extrabold" letterSpacing="tight" lineHeight="1.1">
                Manage your fleet <br />
                <Text as="span" color="blue.600">without the noise.</Text>
              </Heading>
              <Text fontSize="xl" color="gray.600" maxW="xl">
                The high-performance dashboard for tracking vehicle stock, 
                modifications, and sales in one minimalist workspace.
              </Text>
              <Stack direction="row" gap={4}>
                <Button as={Link} to="/inventory" size="xl" colorPalette="blue" px={10} height="14" borderRadius="lg">
                  Enter Dashboard <LuArrowRight style={{ marginLeft: '8px' }} />
                </Button>
              </Stack>
            </Stack>

            <Box flex="1" w="full" bg="gray.50" p={8} borderRadius="2xl" border="1px solid" borderColor="gray.100" shadow="2xl">
              <Text fontWeight="bold" mb={4} color="gray.400" fontSize="xs" textTransform="uppercase" letterSpacing="widest">
                Latest Arrival
              </Text>
              {latestCar ? (
                <Box>
                  <Heading size="xl">{latestCar.make} {latestCar.model}</Heading>
                  <Text fontSize="3xl" color="blue.600" fontWeight="bold" mt={2}>
                    ${latestCar.price.toLocaleString()}
                  </Text>
                  
                  <HStack mt={4} gap={3}>
                    <Badge colorPalette="blue" variant="solid" px={3} py={1}>
                      {new Date(latestCar.year).getFullYear()}
                    </Badge>
                    <Badge colorPalette={latestCar.status === "Sold" ? "red" : "green"} variant="subtle" px={3} py={1}>
                      {latestCar.status}
                    </Badge>
                  </HStack>

                  {latestCar.aiSummary && (
                    <Text mt={4} fontSize="sm" color="gray.600" lineClamp={3}>
                      {latestCar.aiSummary}
                    </Text>
                  )}

                  <Text mt={6} fontSize="xs" color="gray.400" fontFamily="mono">
                    VIN: {latestCar.vinNumber}
                  </Text>
                </Box>
              ) : (
                <Stack gap={4}>
                  <Box h="30px" bg="gray.200" borderRadius="md" w="70%" />
                  <Box h="50px" bg="gray.200" borderRadius="md" w="50%" />
                  <HStack>
                    <Box h="25px" bg="gray.200" borderRadius="full" w="60px" />
                    <Box h="25px" bg="gray.200" borderRadius="full" w="80px" />
                  </HStack>
                </Stack>
              )}
            </Box>
          </Flex>
        </Container>
      </Box>

      {/* Features Grid */}
      <Box bg="gray.50/50" py={24} borderTop="1px solid" borderColor="gray.100">
        <Container maxW="container.xl">
          <SimpleGrid columns={{ base: 1, md: 3 }} gap={16}>
            <Feature 
              icon={LuCar} 
              title="Smart Inventory" 
              text="Automated status tracking from intake to final sale with VIN-level precision."
            />
            <Feature 
              icon={LuWrench} 
              title="Workshop Hub" 
              text="Monitor active modifications and service tasks across your entire collection."
            />
            <Feature 
              icon={LuShieldCheck} 
              title="Sales Security" 
              text="Detailed customer and ownership logs to maintain a perfect digital paper trail."
            />
          </SimpleGrid>
        </Container>
      </Box>
    </Box>
  );
};

const Feature = ({
  icon,
  title,
  text,
}: {
  icon: React.ComponentType<{ size?: number }>;
  title: string;
  text: string;
}) => (
  <Stack gap={4}>
    <Flex w={12} h={12} align="center" justify="center" bg="blue.600" color="white" borderRadius="xl" shadow="lg" shadowColor="blue.100">
      <Icon as={icon} boxSize={6} /> 
    </Flex>
    <Heading size="md" fontWeight="bold">{title}</Heading>
    <Text color="gray.500" lineHeight="relaxed">{text}</Text>
  </Stack>
);