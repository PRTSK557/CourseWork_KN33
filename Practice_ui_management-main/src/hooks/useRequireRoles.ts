import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

export function useRequireRoles(allowedRoles: string[], redirectTo = '/') {
  const navigate = useNavigate();
  const roles = useAuthStore((s) => s.roles);
  const token = useAuthStore((s) => s.token);

  const isAllowed =
    !!token &&
    allowedRoles.some((role) =>
      roles.some((userRole) => userRole.toLowerCase() === role.toLowerCase())
    );

  useEffect(() => {
    if (!token) {
      navigate('/login', { replace: true });
      return;
    }

    if (!isAllowed) {
      navigate(redirectTo, { replace: true });
    }
  }, [token, isAllowed, navigate, redirectTo]);

  return isAllowed;
}
