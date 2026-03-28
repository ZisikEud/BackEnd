'use client';

import { useState } from 'react';

import { statisticsApi } from '@/lib/api';

import { ApiGroup, Input, Section } from './ApiGroup';

export function StatisticsSection() {
  const [monthlyYear, setMonthlyYear] = useState('2024');
  const [calendarYear, setCalendarYear] = useState('2024');
  const [calendarMonth, setCalendarMonth] = useState('1');

  return (
    <Section title="5. 통계 API">
      <ApiGroup
        method="GET"
        endpoint="/api/statistics/summary"
        description="통계 요약"
        onSubmit={() => statisticsApi.getSummary()}
      >
        <span className="text-sm text-gray-500">파라미터 없음</span>
      </ApiGroup>

      <ApiGroup
        method="GET"
        endpoint="/api/statistics/monthly"
        description="월별 통계"
        onSubmit={() => statisticsApi.getMonthly(Number(monthlyYear))}
      >
        <Input value={monthlyYear} onChange={setMonthlyYear} placeholder="년도" />
      </ApiGroup>

      <ApiGroup
        method="GET"
        endpoint="/api/statistics/calendar"
        description="독서 캘린더"
        onSubmit={() =>
          statisticsApi.getCalendar(Number(calendarYear), Number(calendarMonth))
        }
      >
        <Input value={calendarYear} onChange={setCalendarYear} placeholder="년도" />
        <Input value={calendarMonth} onChange={setCalendarMonth} placeholder="월" />
      </ApiGroup>
    </Section>
  );
}
