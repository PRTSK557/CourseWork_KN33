import {
    Box,
    Button,
    Container,
    Flex,
    HStack,
    Text,
} from '@chakra-ui/react';
import {
    BrowserRouter,
    Link,
    Navigate,
    Route,
    Routes,
    useLocation,
    useNavigate,
} from 'react-router-dom';
import {
    LuCar,
    LuLogOut,
    LuPackage,
    LuTrendingUp,
    LuUsers,
    LuWrench,
    LuShield, // Додали іконку для адмін-панелі ролей
} from 'react-icons/lu';
import { FiBarChart2 } from 'react-icons/fi';
import { LandingPage } from './pages/LandingPage';
import { ManagementPage } from './pages/ManagementPage';
import CustomersPage from './pages/CustomersPage';
import { SalesPage } from './pages/SalesPage';
import { ModificationsPage } from './pages/ModificationsPage';
import { AuthPage } from './pages/AuthPage';
import CarPartsPage from './pages/CarPartsPage';
import AnalyticsDashboardPage from './pages/AnalyticsDashboardPage';
import { UserRoleManagement } from './components/Admin/UserRoleManagement'; // Імпорт нової панелі ролей
import { useAuthStore } from './store/useAuthStore';
import { Toaster } from './components/ui/toaster';

const Navbar = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { token, logout, userName, canAccessAnalytics, hasRole } = useAuthStore();

    const hideNav = ['/login'].includes(location.pathname);
    if (!token || hideNav) {
        return null;
    }

    return (
        <Box
            px={8}
            py={4}
            bg="white"
            borderBottom="1px solid"
            borderColor="gray.100"
            position="sticky"
            top="0"
            zIndex="10"
        >
            <Container maxW="container.xl">
                <Flex justify="space-between" align="center">
                    <HStack gap={2} asChild>
                        <Link to="/">
                            <LuCar size={24} color="#2563eb" />
                            <Text fontWeight="bold" fontSize="xl">
                                AUTO.LOGIC
                            </Text>
                        </Link>
                    </HStack>

                    <HStack gap={2} flexWrap="wrap">
                        <NavLink to="/inventory" label="Inventory" icon={LuCar} />
                        <NavLink to="/car-parts" label="Parts" icon={LuPackage} />
                        <NavLink to="/customers" label="Customers" icon={LuUsers} />
                        <NavLink to="/sales" label="Sales" icon={LuTrendingUp} />
                        <NavLink to="/modifications" label="Modifications" icon={LuWrench} />

                        {canAccessAnalytics() && (
                            <NavLink to="/analytics" label="Analytics" icon={FiBarChart2} />
                        )}

                        {/* Кнопка керування ролями відображається ВИКЛЮЧНО для Адміністратора */}
                        {hasRole('Admin') && (
                            <NavLink to="/admin/roles" label="Roles" icon={LuShield} />
                        )}

                        <Box borderLeft="1px solid" borderColor="gray.200" height="20px" mx={2} />
                        <Text fontSize="sm" color="gray.500">
                            {userName}
                        </Text>
                        <Button
                            variant="ghost"
                            colorPalette="red"
                            onClick={() => {
                                logout();
                                navigate('/login');
                            }}
                        >
                            <LuLogOut /> Logout
                        </Button>
                    </HStack>
                </Flex>
            </Container>
        </Box>
    );
};

function NavLink({
    to,
    label,
    icon: Icon,
}: {
    to: string;
    label: string;
    icon: React.ComponentType<{ size?: number }>;
}) {
    const location = useLocation();
    const isActive = location.pathname === to;

    return (
        <Button asChild variant={isActive ? 'solid' : 'ghost'} colorPalette="blue" size="sm">
            <Link to={to}>
                <Icon size={16} /> {label}
            </Link>
        </Button>
    );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
    const token = useAuthStore((s) => s.token);
    return token ? <>{children}</> : <Navigate to="/login" replace />;
}

function ManagerAdminRoute({ children }: { children: React.ReactNode }) {
    const token = useAuthStore((s) => s.token);
    const canAccess = useAuthStore((s) => s.canAccessAnalytics());

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    if (!canAccess) {
        return <Navigate to="/" replace />;
    }

    return <>{children}</>;
}

// Строгий захист маршруту: пропускає лише користувачів із роллю Admin
function AdminRoute({ children }: { children: React.ReactNode }) {
    const token = useAuthStore((s) => s.token);
    const isAdmin = useAuthStore((s) => s.hasRole('Admin'));

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    if (!isAdmin) {
        return <Navigate to="/" replace />;
    }

    return <>{children}</>;
}

export default function App() {
    const token = useAuthStore((s) => s.token);

    return (
        <BrowserRouter>
            <Box minH="100vh" bg="gray.50">
                <Navbar />
                <Routes>
                    <Route path="/login" element={!token ? <AuthPage /> : <Navigate to="/" />} />

                    <Route
                        path="/"
                        element={
                            <ProtectedRoute>
                                <LandingPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/inventory"
                        element={
                            <ProtectedRoute>
                                <DashboardWrapper>
                                    <ManagementPage />
                                </DashboardWrapper>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/car-parts"
                        element={
                            <ProtectedRoute>
                                <DashboardWrapper>
                                    <CarPartsPage />
                                </DashboardWrapper>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/customers"
                        element={
                            <ProtectedRoute>
                                <DashboardWrapper>
                                    <CustomersPage />
                                </DashboardWrapper>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/sales"
                        element={
                            <ProtectedRoute>
                                <DashboardWrapper>
                                    <SalesPage />
                                </DashboardWrapper>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/modifications"
                        element={
                            <ProtectedRoute>
                                <DashboardWrapper>
                                    <ModificationsPage />
                                </DashboardWrapper>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/analytics"
                        element={
                            <ManagerAdminRoute>
                                <DashboardWrapper>
                                    <AnalyticsDashboardPage />
                                </DashboardWrapper>
                            </ManagerAdminRoute>
                        }
                    />

                    {/* Новий маршрут для сторінки зміни ролей (тільки для Admin) */}
                    <Route
                        path="/admin/roles"
                        element={
                            <AdminRoute>
                                <DashboardWrapper>
                                    <UserRoleManagement />
                                </DashboardWrapper>
                            </AdminRoute>
                        }
                    />

                    <Route path="*" element={<Navigate to={token ? '/' : '/login'} replace />} />
                </Routes>
                <Toaster />
            </Box>
        </BrowserRouter>
    );
}

const DashboardWrapper = ({ children }: { children: React.ReactNode }) => (
    <Container maxW="container.xl" py={10}>
        <Box
            p={8}
            bg="white"
            shadow="sm"
            borderRadius="xl"
            border="1px solid"
            borderColor="gray.200"
        >
            {children}
        </Box>
    </Container>
);