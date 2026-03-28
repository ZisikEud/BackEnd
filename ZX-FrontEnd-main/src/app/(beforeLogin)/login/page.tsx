'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/authStore';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const [accountId, setAccountId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(accountId, password);
      router.push('/home');
    } catch (err) {
      setError(err instanceof Error ? err.message : '로그인에 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    // 백엔드 OAuth2 로그인으로 리다이렉트
    window.location.href = 'http://localhost:8080/oauth2/authorization/google';
  };

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="w-[320px] rounded-lg bg-[#333333] p-6">
        <h1 className="mb-6 text-center text-xl font-bold text-white">
          로그인
        </h1>

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <input
            type="text"
            placeholder="아이디"
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
            className="rounded border border-gray-600 bg-gray-700 p-2 text-white"
            required
          />
          <input
            type="password"
            placeholder="비밀번호"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded border border-gray-600 bg-gray-700 p-2 text-white"
            required
          />

          {error && <p className="text-sm text-red-400">{error}</p>}

          <Button type="submit" disabled={isLoading}>
            {isLoading ? '로그인 중...' : '로그인'}
          </Button>
        </form>

        <div className="my-4 flex items-center">
          <div className="flex-1 border-t border-gray-600"></div>
          <span className="px-2 text-sm text-gray-400">또는</span>
          <div className="flex-1 border-t border-gray-600"></div>
        </div>

        <Button
          onClick={handleGoogleLogin}
          variant="outline"
          className="w-full"
        >
          Google로 로그인
        </Button>

        <p className="mt-4 text-center text-sm text-gray-400">
          계정이 없으신가요?{' '}
          <a href="/signup" className="text-blue-400 hover:underline">
            회원가입
          </a>
        </p>
      </div>
    </div>
  );
}
