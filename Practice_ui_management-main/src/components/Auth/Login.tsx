import {
    Box,
    Button,
    Container,
    Flex,
    Heading,
    Icon,
    Input,
    Stack,
    Text,
    VStack,
    Link,
} from '@chakra-ui/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LuCar } from 'react-icons/lu';
import { useAuthStore } from '../../store/useAuthStore';
import { toaster } from '../ui/toaster';
import type { ApiErrorDetails } from '../../utils/apiError';

export function Login() {
    const navigate = useNavigate();
    const { login, register, isLoading } = useAuthStore();
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [userName, setUserName] = useState('');

    const routeAfterLogin = (roles: string[]) => {
        if (roles.some((r) => r === 'Admin' || r === 'Manager')) {
            return '/';
        }
        return '/inventory';
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();

        try {
            if (isLogin) {
                await login(email, password);
                toaster.create({ title: 'Successfully logged in', type: 'success' });
            } else {
                await register({ email, password, userName: userName || undefined });
                toaster.create({ title: 'Account created successfully', type: 'success' });
            }

            const roles = useAuthStore.getState().roles;
            navigate(routeAfterLogin(roles));
        } catch (error) {
            const apiError = error as ApiErrorDetails;
            toaster.create({
                title: apiError.title ?? (isLogin ? 'Login failed' : 'Registration failed'),
                description: apiError.message,
                type: 'error',
            });
        }
    };

    return (
        <Flex minH="100vh" align="center" justify="center" bg="gray.50">
            <Container maxW="md">
                <VStack
                    gap={8}
                    bg="white"
                    p={10}
                    borderRadius="2xl"
                    shadow="xl"
                    border="1px solid"
                    borderColor="gray.100"
                >
                    <VStack gap={2} textAlign="center">
                        <Flex
                            w={12}
                            h={12}
                            bg="blue.600"
                            color="white"
                            align="center"
                            justify="center"
                            borderRadius="xl"
                        >
                            <Icon as={LuCar} boxSize={6} />
                        </Flex>
                        <Heading size="lg">{isLogin ? 'Sign In' : 'Create Account'}</Heading>
                        <Text fontSize="sm" color="gray.500">
                            {isLogin
                                ? 'Manager and Admin access for fleet operations'
                                : 'Register a new account to get started'}
                        </Text>
                    </VStack>

                    <Box as="form" width="full" onSubmit={handleSubmit}>
                        <Stack gap={4}>
                            {!isLogin && (
                                <Input
                                    type="text"
                                    placeholder="Username (Optional)"
                                    value={userName}
                                    onChange={(e) => setUserName(e.target.value)}
                                />
                            )}
                            <Input
                                type="email"
                                placeholder="Email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                            <Input
                                type="password"
                                placeholder="Password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <Button
                                colorPalette="blue"
                                size="lg"
                                type="submit"
                                loading={isLoading}
                                width="full"
                            >
                                {isLogin ? 'Sign In' : 'Register'}
                            </Button>
                        </Stack>
                    </Box>

                    <Text fontSize="sm" color="gray.600">
                        {isLogin ? "Don't have an account? " : "Already have an account? "}
                        <Link
                            color="blue.600"
                            fontWeight="medium"
                            onClick={() => setIsLogin(!isLogin)}
                            style={{ cursor: 'pointer' }}
                        >
                            {isLogin ? 'Register here' : 'Sign In here'}
                        </Link>
                    </Text>
                </VStack>
            </Container>
        </Flex>
    );
}