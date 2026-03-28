'use client';

import { useQuery } from '@tanstack/react-query';
import { Clock, BookOpen, FileText, Trophy, X } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { flowApi, FlowSessionResult } from '@/lib/api';

interface Props {
  sessionId: number;
  isbn13: string;
  onClose: () => void;
}

export default function SessionResultModal({ sessionId, isbn13, onClose }: Props) {
  const { data: result, isLoading } = useQuery<FlowSessionResult>({
    queryKey: ['session-result', sessionId],
    queryFn: () => flowApi.getSessionResult(sessionId),
    enabled: !!sessionId,
  });

  // Duration is already formatted from backend (e.g., "1시간 30분" or "45분")
  const formatDuration = (duration: string) => {
    return duration || '0분';
  };

  // Check if duration is over 1 hour (for celebration message)
  const isOverOneHour = (duration: string) => {
    return duration?.includes('시간');
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
        <div className="text-white">로딩 중...</div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-950 p-8"
      >
        {/* 닫기 버튼 */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-zinc-500 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        {/* 헤더 */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-orange-500/20">
            <Trophy className="h-8 w-8 text-orange-500" />
          </div>
          <h2 className="text-xl font-bold text-white">집중 완료!</h2>
          <p className="mt-1 text-sm text-zinc-500">오늘도 수고했어요</p>
        </div>

        {/* 결과 통계 */}
        <div className="mb-8 grid grid-cols-2 gap-4">
          <div className="rounded-lg bg-zinc-900 p-4 text-center">
            <Clock className="mx-auto mb-2 h-6 w-6 text-blue-400" />
            <div className="text-2xl font-bold text-white">
              {result ? formatDuration(result.duration) : '-'}
            </div>
            <div className="text-xs text-zinc-500">집중 시간</div>
          </div>
          <div className="rounded-lg bg-zinc-900 p-4 text-center">
            <FileText className="mx-auto mb-2 h-6 w-6 text-green-400" />
            <div className="text-2xl font-bold text-white">
              {result?.memoCount || 0}
            </div>
            <div className="text-xs text-zinc-500">작성한 메모</div>
          </div>
        </div>

        {/* 읽은 페이지 */}
        {result && result.pagesRead > 0 && (
          <div className="mb-8 rounded-lg bg-zinc-900 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-orange-400" />
                <span className="text-zinc-400">읽은 페이지</span>
              </div>
              <span className="text-lg font-bold text-white">
                {result.startPage} → {result.endPage} ({result.pagesRead}p)
              </span>
            </div>
          </div>
        )}

        {/* 액션 버튼 */}
        <div className="flex flex-col gap-3">
          <Link href={`/books/report/${isbn13}`}>
            <Button className="w-full bg-orange-500 hover:bg-orange-600">
              <FileText className="mr-2 h-4 w-4" />
              독서 노트 작성하기
            </Button>
          </Link>
          <Link href={`/books/${isbn13}`}>
            <Button variant="outline" className="w-full">
              책 상세로 돌아가기
            </Button>
          </Link>
        </div>

        {/* 격려 메시지 */}
        {result && isOverOneHour(result.duration) && (
          <div className="mt-6 rounded-lg bg-gradient-to-r from-orange-500/10 to-yellow-500/10 p-4 text-center">
            <p className="text-sm text-orange-300">
              1시간 이상 집중했어요! 대단해요!
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
