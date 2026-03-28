'use client';

import { useQuery } from '@tanstack/react-query';
import {
  Book,
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  TrendingUp,
} from 'lucide-react';
import { useState } from 'react';

import PageContainer from '@/components/PageContainer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { statisticsApi, StatsSummary, MonthlyStats, CalendarData } from '@/lib/api';

export default function StatisticsPage() {
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [calendarYear, setCalendarYear] = useState(currentYear);
  const [calendarMonth, setCalendarMonth] = useState(currentMonth);

  // 통계 요약
  const { data: summary, isLoading: summaryLoading } = useQuery<StatsSummary>({
    queryKey: ['statistics', 'summary'],
    queryFn: () => statisticsApi.getSummary(),
  });

  // 월별 통계
  const { data: monthlyStats, isLoading: monthlyLoading } = useQuery<MonthlyStats[]>({
    queryKey: ['statistics', 'monthly', selectedYear],
    queryFn: () => statisticsApi.getMonthly(selectedYear),
  });

  // 독서 캘린더
  const { data: calendarData, isLoading: calendarLoading } = useQuery<CalendarData>({
    queryKey: ['statistics', 'calendar', calendarYear, calendarMonth],
    queryFn: () => statisticsApi.getCalendar(calendarYear, calendarMonth),
  });

  const handlePrevMonth = () => {
    if (calendarMonth === 1) {
      setCalendarMonth(12);
      setCalendarYear(calendarYear - 1);
    } else {
      setCalendarMonth(calendarMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (calendarMonth === 12) {
      setCalendarMonth(1);
      setCalendarYear(calendarYear + 1);
    } else {
      setCalendarMonth(calendarMonth + 1);
    }
  };

  // 캘린더 일 생성
  const generateCalendarDays = () => {
    const firstDay = new Date(calendarYear, calendarMonth - 1, 1).getDay();
    const daysInMonth = new Date(calendarYear, calendarMonth, 0).getDate();
    const days = [];

    // 빈 칸 추가
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    // 날짜 추가
    for (let i = 1; i <= daysInMonth; i++) {
      const dateStr = `${calendarYear}-${String(calendarMonth).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const dayData = calendarData?.days?.find((d) => d.date === dateStr);
      days.push({
        day: i,
        hasReading: dayData?.hasReading || false,
        minutes: dayData?.minutes || 0,
      });
    }

    return days;
  };

  return (
    <PageContainer as="main" className="flex flex-col gap-6">
      <h1 className="text-3xl font-semibold">통계</h1>

      {/* 요약 카드 */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">총 도서</CardTitle>
            <Book className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {summaryLoading ? '-' : summary?.totalBooks || 0}권
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">완독</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {summaryLoading ? '-' : summary?.completedBooks || 0}권
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">총 독서 시간</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {summaryLoading
                ? '-'
                : Math.floor((summary?.totalReadingTime || 0) / 60)}시간
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">연속 독서</CardTitle>
            <Flame className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {summaryLoading ? '-' : summary?.streakDays || 0}일
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 월별 통계 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              월별 독서 통계
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedYear(selectedYear - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm font-medium">{selectedYear}년</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedYear(selectedYear + 1)}
                disabled={selectedYear >= currentYear}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {monthlyLoading ? (
            <div className="flex h-40 items-center justify-center">로딩 중...</div>
          ) : (
            <div className="grid grid-cols-4 gap-4 lg:grid-cols-6">
              {Array.from({ length: 12 }, (_, i) => {
                const monthData = Array.isArray(monthlyStats)
                  ? monthlyStats.find((m) => m.month === i + 1)
                  : undefined;
                return (
                  <div
                    key={i}
                    className="flex flex-col items-center rounded-lg border p-3"
                  >
                    <span className="text-sm text-muted-foreground">
                      {i + 1}월
                    </span>
                    <span className="text-lg font-bold">
                      {monthData?.booksCompleted || 0}권
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {Math.floor((monthData?.readingTime || 0) / 60)}시간
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 독서 캘린더 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              독서 캘린더
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handlePrevMonth}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm font-medium">
                {calendarYear}년 {calendarMonth}월
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleNextMonth}
                disabled={
                  calendarYear === currentYear && calendarMonth === currentMonth
                }
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {calendarLoading ? (
            <div className="flex h-40 items-center justify-center">로딩 중...</div>
          ) : (
            <>
              <div className="mb-2 grid grid-cols-7 gap-1 text-center text-sm text-muted-foreground">
                {['일', '월', '화', '수', '목', '금', '토'].map((day) => (
                  <div key={day}>{day}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {generateCalendarDays().map((day, index) => (
                  <div
                    key={index}
                    className={`flex aspect-square items-center justify-center rounded-md text-sm ${
                      day === null
                        ? ''
                        : day.hasReading
                          ? 'bg-green-500 text-white'
                          : 'bg-muted'
                    }`}
                    title={day?.minutes ? `${day.minutes}분 독서` : ''}
                  >
                    {day?.day || ''}
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 rounded bg-green-500" />
                  <span>독서한 날</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 rounded bg-muted" />
                  <span>독서 안 한 날</span>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </PageContainer>
  );
}
