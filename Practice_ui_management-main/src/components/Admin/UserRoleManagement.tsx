import { useState, useEffect } from 'react';
import {
    Box,
    Button,
    Container,
    Heading,
    Stack,
    Text,
    VStack,
    NativeSelect,
    Spinner,
    Center,
} from '@chakra-ui/react';
import { assignUserRole, fetchUsers } from '../../api/authApi';
import { useAuthStore } from '../../store/useAuthStore';
import { toaster } from '../ui/toaster';
import { parseApiError } from '../../utils/apiError';
import type { UserDto } from '../../types/auth';

export function UserRoleManagement() {
    const hasRole = useAuthStore((state) => state.hasRole);
    const currentUserId = useAuthStore((state) => state.userId); // Щоб не змінити роль самому собі випадково

    const [users, setUsers] = useState<UserDto[]>([]);
    const [isLoadingUsers, setIsLoadingUsers] = useState(true);

    const [targetUserId, setTargetUserId] = useState('');
    const [selectedRole, setSelectedRole] = useState('Manager');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Безпечна перевірка доступу
    if (!hasRole('Admin')) {
        return (
            <Container maxW="lg" py={10} textAlign="center">
                <Heading size="md" color="red.500">Access Denied</Heading>
                <Text mt={2}>Only system Administrators can access this page.</Text>
            </Container>
        );
    }

    // Завантаження списку користувачів при відкритті компонента
    useEffect(() => {
        const loadUsers = async () => {
            setIsLoadingUsers(true);
            try {
                const data = await fetchUsers();
                // Фільтруємо поточного адміна зі списку, щоб він не міг змінити роль самому собі
                const filteredUsers = data.filter(u => u.id !== currentUserId);
                setUsers(filteredUsers);

                // Встановлюємо першого користувача за замовчуванням, якщо список не порожній
                if (filteredUsers.length > 0) {
                    setTargetUserId(filteredUsers[0].id);
                }
            } catch (error) {
                toaster.create({
                    title: 'Failed to load users',
                    description: 'Make sure the GET /auth/users endpoint exists.',
                    type: 'error'
                });
            } finally {
                setIsLoadingUsers(false);
            }
        };

        loadUsers();
    }, [currentUserId]);

    const handleAssignRole = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!targetUserId) {
            toaster.create({ title: 'Please select a user', type: 'error' });
            return;
        }

        setIsSubmitting(true);
        try {
            await assignUserRole(targetUserId, selectedRole);
            toaster.create({
                title: `Successfully assigned role ${selectedRole}`,
                type: 'success',
            });

            // Оновлюємо список після зміни ролі, щоб підтягнути нові дані
            const updatedUsers = await fetchUsers();
            setUsers(updatedUsers.filter(u => u.id !== currentUserId));

        } catch (error) {
            const apiError = parseApiError(error);
            toaster.create({
                title: 'Failed to update role',
                description: apiError.message,
                type: 'error',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Container maxW="md" py={10}>
            <VStack
                gap={6}
                bg="white"
                p={8}
                borderRadius="xl"
                shadow="md"
                border="1px solid"
                borderColor="gray.200"
            >
                <VStack gap={1} align="start" width="full">
                    <Heading size="md">User Role Management</Heading>
                    <Text fontSize="sm" color="gray.500">
                        Elevate user permissions to Admin or Manager status.
                    </Text>
                </VStack>

                {isLoadingUsers ? (
                    <Center py={6} flexDirection="column" gap={4}>
                        <Spinner color="blue.500" />
                        <Text fontSize="sm" color="gray.500">Loading users...</Text>
                    </Center>
                ) : (
                    <Box as="form" width="full" onSubmit={handleAssignRole}>
                        <Stack gap={4}>
                            <Box>
                                <Text fontSize="xs" fontWeight="bold" mb={2} color="gray.700">
                                    SELECT USER
                                </Text>
                                {users.length === 0 ? (
                                    <Text fontSize="sm" color="red.500">No other users found.</Text>
                                ) : (
                                    <NativeSelect.Root size="sm">
                                        <NativeSelect.Field
                                            value={targetUserId}
                                            onChange={(e) => setTargetUserId(e.target.value)}
                                        >
                                            {users.map((user) => (
                                                <option key={user.id} value={user.id}>
                                                    {user.userName ? `${user.userName} (${user.email})` : user.email}
                                                    {' '}- [{user.roles.join(', ') || 'User'}]
                                                </option>
                                            ))}
                                        </NativeSelect.Field>
                                    </NativeSelect.Root>
                                )}
                            </Box>

                            <Box>
                                <Text fontSize="xs" fontWeight="bold" mb={2} color="gray.700">
                                    SELECT NEW ROLE
                                </Text>
                                <NativeSelect.Root size="sm" disabled={users.length === 0}>
                                    <NativeSelect.Field
                                        value={selectedRole}
                                        onChange={(e) => setSelectedRole(e.target.value)}
                                    >
                                        <option value="Manager">Manager</option>
                                        <option value="Admin">Admin</option>
                                    </NativeSelect.Field>
                                </NativeSelect.Root>
                            </Box>

                            <Button
                                colorPalette="blue"
                                type="submit"
                                loading={isSubmitting}
                                disabled={users.length === 0}
                                width="full"
                                mt={2}
                            >
                                Assign Role
                            </Button>
                        </Stack>
                    </Box>
                )}
            </VStack>
        </Container>
    );
}