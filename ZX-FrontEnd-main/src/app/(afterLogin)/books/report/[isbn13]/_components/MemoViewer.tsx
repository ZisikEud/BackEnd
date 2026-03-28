'use client';

import { useQuery } from '@tanstack/react-query';
import { BookOpen, X, Clock } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { getMemos } from '@/services/memo.api';

type MemoItem = {
  _id: string;
  content: string;
  pageNumber?: number;
  createdAt: string;
};

interface Props {
  isbn13: string;
  onInsertMemo?: (content: string) => void;
}

export default function MemoViewer({ isbn13, onInsertMemo }: Props) {
  const [open, setOpen] = useState(false);

  const { data: memos, isLoading } = useQuery<MemoItem[]>({
    queryKey: ['memos', isbn13],
    queryFn: () => getMemos({ isbn13 }),
    enabled: open && !!isbn13,
  });

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        className="flex items-center justify-center gap-1"
      >
        <BookOpen className="h-4 w-4" />
        <span>메모보기</span>
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="relative w-full max-w-2xl max-h-[80vh] m-4 rounded-lg bg-zinc-900 flex flex-col">
            <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-4">
              <h2 className="text-lg font-semibold">집중모드 메모</h2>
              <button
                onClick={() => setOpen(false)}
                className="text-zinc-400 hover:text-zinc-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {isLoading ? (
                <div className="flex items-center justify-center py-12 text-zinc-400">
                  로딩 중...
                </div>
              ) : memos && memos.length > 0 ? (
                <div className="space-y-4">
                  {memos.map((memo) => (
                    <MemoCard
                      key={memo._id}
                      memo={memo}
                      onInsert={onInsertMemo}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-zinc-400">
                  <BookOpen className="h-12 w-12 mb-4 opacity-50" />
                  <p>집중모드에서 작성한 메모가 없습니다.</p>
                  <p className="text-sm mt-1">집중모드에서 독서 중 메모를 작성해보세요!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function MemoCard({
  memo,
  onInsert,
}: {
  memo: MemoItem;
  onInsert?: (content: string) => void;
}) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-800/50 p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          {memo.pageNumber && (
            <div className="mb-2 flex items-center gap-1 text-xs text-orange-400">
              <BookOpen className="h-3 w-3" />
              <span>p. {memo.pageNumber}</span>
            </div>
          )}
          <p className="whitespace-pre-wrap text-zinc-100">{memo.content}</p>
          <div className="mt-2 flex items-center gap-1 text-xs text-zinc-500">
            <Clock className="h-3 w-3" />
            <span>{new Date(memo.createdAt).toLocaleString('ko-KR')}</span>
          </div>
        </div>
        {onInsert && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onInsert(memo.content)}
            className="shrink-0"
          >
            노트에 추가
          </Button>
        )}
      </div>
    </div>
  );
}
