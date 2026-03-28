'use client';

import { useState } from 'react';

import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

import { Input, Section } from './ApiGroup';

export function LoginSection() {
  const { login, logout, checkAuth } = useAuthStore();
  const [loginId, setLoginId] = useState('');
  const [loginPw, setLoginPw] = useState('');
  const [loginResult, setLoginResult] = useState('');

  const [signupId, setSignupId] = useState('');
  const [signupPw, setSignupPw] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupUsername, setSignupUsername] = useState('');
  const [signupResult, setSignupResult] = useState('');

  const handleLogin = async () => {
    try {
      await login(loginId, loginPw);
      setLoginResult('로그인 성공');
    } catch (err) {
      setLoginResult(err instanceof Error ? err.message : '로그인 실패');
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setLoginResult('로그아웃 성공');
    } catch (err) {
      setLoginResult(err instanceof Error ? err.message : '로그아웃 실패');
    }
  };

  const handleSignup = async () => {
    try {
      await authApi.signup({
        accountId: signupId,
        password: signupPw,
        email: signupEmail,
        username: signupUsername,
      });
      setSignupResult('회원가입 성공');
    } catch (err) {
      setSignupResult(err instanceof Error ? err.message : '회원가입 실패');
    }
  };

  return (
    <Section title="로그인">
      {/* 로컬 로그인 */}
      <div className="mb-4 rounded bg-gray-50 p-4">
        <div className="mb-2 font-bold">로컬 계정 로그인</div>
        <div className="flex flex-wrap items-center gap-2">
          <Input value={loginId} onChange={setLoginId} placeholder="아이디" />
          <Input
            value={loginPw}
            onChange={setLoginPw}
            placeholder="비밀번호"
            type="password"
          />
          <button
            onClick={handleLogin}
            className="rounded bg-green-500 px-4 py-2 text-sm text-white hover:bg-green-600"
          >
            로그인
          </button>
          <button
            onClick={handleLogout}
            className="rounded bg-blue-500 px-4 py-2 text-sm text-white hover:bg-blue-600"
          >
            로그아웃
          </button>
          <button
            onClick={checkAuth}
            className="rounded bg-gray-500 px-4 py-2 text-sm text-white hover:bg-gray-600"
          >
            상태 확인
          </button>
        </div>
        {loginResult && (
          <pre className="mt-2 rounded bg-gray-800 p-3 text-sm text-green-300">
            {loginResult}
          </pre>
        )}
      </div>

      {/* OAuth 로그인 */}
      <div className="mb-4 rounded bg-gray-50 p-4">
        <div className="mb-2 font-bold">OAuth2 로그인</div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="http://localhost:8080/oauth2/authorization/google"
            className="rounded bg-red-500 px-4 py-2 text-sm text-white hover:bg-red-600"
          >
            Google 로그인
          </a>
          <a
            href="http://localhost:8080/oauth2/authorization/naver"
            className="rounded bg-green-600 px-4 py-2 text-sm text-white hover:bg-green-700"
          >
            Naver 로그인
          </a>
        </div>
      </div>

      {/* 회원가입 */}
      <div className="mb-4 rounded bg-gray-50 p-4">
        <div className="mb-2 font-bold">회원가입 (테스트용)</div>
        <div className="flex flex-wrap items-center gap-2">
          <Input
            value={signupId}
            onChange={setSignupId}
            placeholder="아이디"
          />
          <Input
            value={signupPw}
            onChange={setSignupPw}
            placeholder="비밀번호"
            type="password"
          />
          <Input
            value={signupEmail}
            onChange={setSignupEmail}
            placeholder="이메일"
          />
          <Input
            value={signupUsername}
            onChange={setSignupUsername}
            placeholder="이름"
          />
          <button
            onClick={handleSignup}
            className="rounded bg-green-500 px-4 py-2 text-sm text-white hover:bg-green-600"
          >
            회원가입
          </button>
        </div>
        {signupResult && (
          <pre className="mt-2 rounded bg-gray-800 p-3 text-sm text-green-300">
            {signupResult}
          </pre>
        )}
      </div>
    </Section>
  );
}
