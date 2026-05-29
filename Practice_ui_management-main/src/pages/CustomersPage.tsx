import { useEffect, useState, useMemo } from 'react';
import { 
  Box, Button, Heading, HStack, Table, Badge, Spinner, 
  Container, Text, Stack, IconButton, Input, Grid, Card
} from "@chakra-ui/react";
import { 
  LuUserPlus, LuMail, LuPhone, LuPencil, LuSearch, 
  LuChevronUp, LuChevronDown, LuArrowUpDown, LuUsers, 
  LuUserCheck, LuUserX 
} from "react-icons/lu";
import { useCustomerStore } from '../store/useCustomerStore';
import { AddCustomerModal } from '../components/AddCustomerModal';
import { EditCustomerModal } from '../components/EditCustomerModal';
import type { CustomerStatus, Customer } from '../types/customer';

type SortKeys = 'firstName' | 'email' | 'status';
type SortOrder = 'asc' | 'desc' | null;

const CustomersPage = () => {
  const { customers, isLoading, fetchCustomers } = useCustomerStore();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: SortKeys, order: SortOrder }>({ 
    key: 'firstName', 
    order: null 
  });

  useEffect(() => { fetchCustomers(); }, [fetchCustomers]);

  const handleSort = (key: SortKeys) => {
    let order: SortOrder = 'asc';
    if (sortConfig.key === key && sortConfig.order === 'asc') order = 'desc';
    else if (sortConfig.key === key && sortConfig.order === 'desc') order = null;
    setSortConfig({ key, order });
  };

  const processedCustomers = useMemo(() => {
    let filtered = customers.filter(c => 
      `${c.firstName} ${c.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phoneNumber.includes(searchQuery)
    );

    if (!sortConfig.order) return filtered;

    return [...filtered].sort((a, b) => {
      const aValue = String(a[sortConfig.key]).toLowerCase();
      const bValue = String(b[sortConfig.key]).toLowerCase();
      if (aValue < bValue) return sortConfig.order === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.order === 'asc' ? 1 : -1;
      return 0;
    });
  }, [customers, sortConfig, searchQuery]);

  const stats = useMemo(() => ({
    total: customers.length,
    active: customers.filter(c => c.status === 'Active').length,
    blacklisted: customers.filter(c => c.status === 'Blacklisted').length,
  }), [customers]);

  const getStatusColor = (status: CustomerStatus) => {
    switch (status) {
      case 'Active': return 'green';
      case 'Inactive': return 'gray';
      case 'Blacklisted': return 'red';
      default: return 'gray';
    }
  };

  const SortIndicator = ({ column }: { column: SortKeys }) => {
    if (sortConfig.key !== column || !sortConfig.order) return <LuArrowUpDown size={12} style={{ opacity: 0.3 }} />;
    return sortConfig.order === 'asc' ? <LuChevronUp size={14} /> : <LuChevronDown size={14} />;
  };

  return (
    <Box p={8} maxW="1400px" mx="auto" bg="gray.50/50" minH="100vh">
      <Stack direction={{ base: 'column', md: 'row' }} justify="space-between" align={{ md: 'flex-end' }} mb={8} gap={6}>
        <Box>
          <Badge colorPalette="blue" variant="subtle" mb={2} borderRadius="md">CRM Module</Badge>
          <Heading size="2xl" tracking="tight" color="gray.800">Customer Directory</Heading>
          <Text color="gray.500">Manage client relationships and account permissions.</Text>
        </Box>
        
        <HStack gap="3" w={{ base: 'full', md: 'auto' }}>
          <Box position="relative" minW={{ md: "320px" }}>
            <Input 
              placeholder="Search customers..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              pl="10"
              bg="white"
              borderRadius="xl"
              borderWidth="1px"
              _focus={{ borderColor: "blue.500", boxShadow: "sm" }}
            />
            <Box position="absolute" left="3" top="50%" transform="translateY(-50%)" color="gray.400">
              <LuSearch size={18} />
            </Box>
          </Box>
          <Button colorPalette="blue" borderRadius="xl" onClick={() => setIsAddModalOpen(true)} gap="2" px="6" boxShadow="sm">
            <LuUserPlus /> Add Customer
          </Button>
        </HStack>
      </Stack>

      <Grid templateColumns={{ base: '1fr', md: 'repeat(3, 1fr)' }} gap={6} mb={10}>
        {[
          { label: 'Total Clients', val: stats.total, icon: LuUsers, color: 'blue' },
          { label: 'Active Accounts', val: stats.active, icon: LuUserCheck, color: 'green' },
          { label: 'Restrictions', val: stats.blacklisted, icon: LuUserX, color: 'red' },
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

      {isLoading ? (
        <HStack justify="center" py="20"><Spinner size="xl" color="blue.600" weight="4px" /></HStack>
      ) : (
        <Box bg="white" borderRadius="2xl" border="1px solid" borderColor="gray.200" boxShadow="sm" overflow="hidden">
          <Table.Root size="lg" variant="line" interactive>
            <Table.Header bg="gray.50/80">
              <Table.Row>
                <Table.ColumnHeader cursor="pointer" onClick={() => handleSort('firstName')} _hover={{ color: "blue.600" }}>
                  <HStack gap="2">Full Name <SortIndicator column="firstName" /></HStack>
                </Table.ColumnHeader>
                
                <Table.ColumnHeader cursor="pointer" onClick={() => handleSort('email')} _hover={{ color: "blue.600" }}>
                  <HStack gap="2">Contact Information <SortIndicator column="email" /></HStack>
                </Table.ColumnHeader>
                
                <Table.ColumnHeader cursor="pointer" onClick={() => handleSort('status')} _hover={{ color: "blue.600" }}>
                  <HStack gap="2">Account Status <SortIndicator column="status" /></HStack>
                </Table.ColumnHeader>
                
                <Table.ColumnHeader textAlign="right">Actions</Table.ColumnHeader>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {processedCustomers.map((customer) => (
                <Table.Row key={customer.id} _hover={{ bg: "blue.50/30" }} transition="background 0.2s">
                  <Table.Cell>
                    <Text fontWeight="bold" color="gray.800">
                      {customer.firstName} {customer.lastName}
                    </Text>
                  </Table.Cell>
                  <Table.Cell>
                    <Stack gap="0">
                      <HStack gap="2" color="blue.600">
                        <LuMail size={14} /> 
                        <Text fontSize="sm" fontWeight="medium">{customer.email}</Text>
                      </HStack>
                      <HStack gap="2" color="gray.500">
                        <LuPhone size={14} /> 
                        <Text fontSize="xs" fontFamily="mono">{customer.phoneNumber}</Text>
                      </HStack>
                    </Stack>
                  </Table.Cell>
                  <Table.Cell>
                    <Badge variant="solid" colorPalette={getStatusColor(customer.status)} borderRadius="lg" px="3" size="md">
                      {customer.status}
                    </Badge>
                  </Table.Cell>
                  <Table.Cell textAlign="right">
                    <IconButton 
                      variant="ghost" 
                      size="sm" 
                      color="gray.400"
                      _hover={{ color: "blue.600", bg: "blue.50" }}
                      onClick={() => { setSelectedCustomer(customer); setIsEditModalOpen(true); }}
                    >
                      <LuPencil size={18} />
                    </IconButton>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Root>
          
          {processedCustomers.length === 0 && (
            <Box py="24" textAlign="center" bg="white">
              <Box mb={4} display="flex" justifyContent="center" color="gray.300">
                <LuUsers size={48} />
              </Box>
              <Text color="gray.800" fontSize="xl" fontWeight="semibold">No customers found</Text>
              <Text color="gray.500" mt={1}>Try adjusting your search filters or add a new client.</Text>
            </Box>
          )}
        </Box>
      )}

      <AddCustomerModal open={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} />
      {selectedCustomer && (
        <EditCustomerModal 
          customer={selectedCustomer} 
          open={isEditModalOpen} 
          onClose={() => { setIsEditModalOpen(false); setSelectedCustomer(null); }} 
        />
      )}
    </Box>
  );
};

export default CustomersPage;