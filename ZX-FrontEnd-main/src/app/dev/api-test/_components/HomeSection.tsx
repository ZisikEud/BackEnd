'use client';

import { homeApi } from '@/lib/api';

import { ApiGroup, Section } from './ApiGroup';

export function HomeSection() {
  return (
    <Section title="6. 홈 화면 API">
      <ApiGroup
        method="GET"
        endpoint="/api/home/profile-card"
        description="프로필 카드"
        onSubmit={() => homeApi.getProfileCard()}
      >
        <span className="text-sm text-gray-500">파라미터 없음</span>
      </ApiGroup>

      <ApiGroup
        method="GET"
        endpoint="/api/home/literary-card"
        description="오늘의 문학 카드"
        onSubmit={() => homeApi.getLiteraryCard()}
      >
        <span className="text-sm text-gray-500">파라미터 없음</span>
      </ApiGroup>

      <ApiGroup
        method="GET"
        endpoint="/api/home/reading-card"
        description="현재 읽는 책 카드"
        onSubmit={() => homeApi.getReadingCard()}
      >
        <span className="text-sm text-gray-500">파라미터 없음</span>
      </ApiGroup>
    </Section>
  );
}
