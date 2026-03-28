'use client';

import { useState } from 'react';

import { useAuthStore } from '@/store/authStore';

import { BookSection } from './_components/BookSection';
import { FlowSection } from './_components/FlowSection';
import { HomeSection } from './_components/HomeSection';
import { LibrarySection } from './_components/LibrarySection';
import { LoginSection } from './_components/LoginSection';
import { MailboxSection } from './_components/MailboxSection';
import { NoteSection } from './_components/NoteSection';
import { ProfileSection } from './_components/ProfileSection';
import { StatisticsSection } from './_components/StatisticsSection';

const TABS = [
  { id: 'book', label: '1. 책 (로컬)' },
  { id: 'library', label: '2. 서재' },
  { id: 'flow', label: '3. 집중모드' },
  { id: 'note', label: '4. 독서노트' },
  { id: 'statistics', label: '5. 통계' },
  { id: 'home', label: '6. 홈' },
  { id: 'mailbox', label: '7. 우편함' },
  { id: 'profile', label: '8. 프로필' },
];

export default function ApiTestPage() {
  const [activeTab, setActiveTab] = useState('book');
  const { user, isAuthenticated } = useAuthStore();

  return (
    <div className="min-h-screen bg-gray-100 p-5">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-5 border-b-4 border-green-500 pb-3 text-3xl font-bold">
          DOKHU API 테스트
        </h1>

        {/* 로그인 상태 */}
        <div
          className={`mb-5 rounded-lg p-4 ${
            isAuthenticated
              ? 'bg-green-100 text-green-800'
              : 'bg-red-100 text-red-800'
          }`}
        >
          {isAuthenticated
            ? `로그인됨: ${user?.username || user?.accountId} (ID: ${user?.id})`
            : '로그인되지 않음 - 일부 API는 로그인이 필요합니다.'}
        </div>

        {/* 로그인 섹션 */}
        <LoginSection />

        {/* 탭 */}
        <div className="mb-5 flex flex-wrap gap-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-t px-5 py-2 text-sm ${
                activeTab === tab.id
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 탭 컨텐츠 */}
        {activeTab === 'book' && <BookSection />}
        {activeTab === 'library' && <LibrarySection />}
        {activeTab === 'flow' && <FlowSection />}
        {activeTab === 'note' && <NoteSection />}
        {activeTab === 'statistics' && <StatisticsSection />}
        {activeTab === 'home' && <HomeSection />}
        {activeTab === 'mailbox' && <MailboxSection />}
        {activeTab === 'profile' && <ProfileSection />}
      </div>
    </div>
  );
}
