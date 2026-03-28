'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { useAuthStore } from '@/store/authStore';

const PROTECTED_ROUTES = ['/home', '/books', '/profile', '/statistics', '/mailbox', '/focus'];
const GUEST_ROUTES = ['/login', '/signup'];
const BYPASS_AUTH_ROUTES = ['/dev']; // 인증 체크를 건너뛰는 경로

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { isAuthenticated, isLoading, checkAuth } = useAuthStore();
  const pathname = usePathname();
  const router = useRouter();

  // 인증 체크를 건너뛸 경로인지 확인
  const shouldBypassAuth = BYPASS_AUTH_ROUTES.some((route) =>
    pathname.startsWith(route),
  );

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (isLoading || shouldBypassAuth) return;

    const isProtectedRoute = PROTECTED_ROUTES.some((route) =>
      pathname.startsWith(route),
    );
    const isGuestRoute = GUEST_ROUTES.includes(pathname);

    if (isProtectedRoute && !isAuthenticated) {
      router.push('/login');
    }

    if (isGuestRoute && isAuthenticated) {
      router.push('/home');
    }
  }, [isAuthenticated, isLoading, pathname, router, shouldBypassAuth]);

  // dev 경로는 로딩 상태와 관계없이 바로 렌더링
  if (shouldBypassAuth) {
    return <>{children}</>;
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg">로딩 중...</div>
      </div>
    );
  }

  return <>{children}</>;
}
