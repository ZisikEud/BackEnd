'use client';

import { BookText, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { homeApi, LiteraryCard as LiteraryCardData } from '@/lib/api';

export default function LiteraryCard() {
  const [literary, setLiterary] = useState<LiteraryCardData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchLiterary = async () => {
    setLoading(true);
    try {
      const data = await homeApi.getLiteraryCard();
      setLiterary(data);
    } catch (error) {
      console.error('Failed to fetch literary card:', error);
      // 기본 문학 카드
      setLiterary({
        id: 0,
        type: 'DAILY',
        content: '책은 한 권 한 권이 하나의 세계이다.',
        author: '헤르만 헤세',
        source: '독서의 기술',
        displayDate: new Date().toISOString(),
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiterary();
  }, []);

  return (
    <div className="bg-background-secondary border-border-primary flex flex-col gap-4 rounded-xs border p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookText className="h-4 w-4 text-purple-500" />
          <span className="text-text-neutral-secondary text-xs">오늘의 문학</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={fetchLiterary}
          disabled={loading}
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </Button>
      </div>

      {/* Content */}
      <div className="flex flex-col gap-4">
        <blockquote className="border-l-4 border-purple-500 pl-4 italic">
          <p className="text-text-neutral-primary text-base leading-relaxed">
            {loading ? '로딩 중...' : literary?.content || '-'}
          </p>
        </blockquote>
        <div className="text-right">
          <p className="text-text-neutral-secondary text-sm font-medium">
            {literary?.author || '-'}
          </p>
          <p className="text-text-neutral-tertiary text-xs">
            {literary?.source || '-'}
          </p>
        </div>
      </div>
    </div>
  );
}
