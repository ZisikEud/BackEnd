'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BookOpen, NotebookPenIcon, X } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { getMemos, postMemo } from '@/services/memo.api';

type MemoItem = {
  _id: string;
  userId: string;
  isbn13: string;
  content: string;
  pageNumber?: number;
  createdAt: string;
  updatedAt: string;
};

type Data = MemoItem[];

export default function MemoSidebar({ isbn13 }: { isbn13: string }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState('');
  const [pageNumber, setPageNumber] = useState<string>('');

  const { data, isLoading } = useQuery<Data>({
    queryKey: ['memos', isbn13],
    queryFn: () => getMemos({ isbn13 }),
    enabled: open && !!isbn13,
  });

  const { mutate, isPending } = useMutation({
    mutationKey: ['create-memo'],
    mutationFn: () => postMemo({
      isbn13,
      content,
      pageNumber: pageNumber ? parseInt(pageNumber) : undefined
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['memos', isbn13] });
      setContent('');
      setPageNumber('');
    },
    onError: () => {
      alert('메모 저장에 실패했습니다.');
    },
  });

  const onChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const _value = e.target.value;
    setContent(_value);
  };

  const onSubmit: React.FormEventHandler = (e) => {
    e.preventDefault();
    if (!isbn13) {
      alert('잘못된 접근입니다.');
      return;
    }
    if (!content.trim()) {
      alert('내용을 입력해주세요');
      return;
    }
    mutate();
  };

  return (
    <>
      <Tooltip delayDuration={300}>
        <TooltipTrigger asChild>
          <button
            className="bg-background-secondary fixed top-1/2 right-0 z-100 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-tl-sm rounded-bl-sm"
            onClick={() => setOpen((prev) => !prev)}
          >
            <NotebookPenIcon size={20} />
          </button>
        </TooltipTrigger>

        <TooltipContent side="left">
          <p className="text-lg font-semibold">독서 메모 열기</p>
        </TooltipContent>
      </Tooltip>

      {open && (
        <div className="fixed top-0 left-0 z-20 h-dvh w-dvw bg-black/40" />
      )}
      <div
        className={cn([
          'fixed top-0 right-0 z-101',
          'h-dvh w-[580px] p-4',
          'flex flex-col gap-4',
          'bg-primary-foreground',
          'translate-x-[580px] transition-all duration-300',
          open && 'translate-x-0',
        ])}
      >
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full"
          onClick={() => setOpen((prev) => !prev)}
        >
          <X />
        </Button>

        <div className="flex grow flex-col gap-3 overflow-y-auto">
          {isLoading ? (
            <div className="text-muted-foreground text-center py-8">로딩 중...</div>
          ) : data && data.length > 0 ? (
            data.map((item) => (
              <div key={item._id} className="bg-muted rounded-xl p-4">
                {item.pageNumber && (
                  <div className="mb-2 flex items-center gap-1 text-xs text-orange-400">
                    <BookOpen className="h-3 w-3" />
                    <span>p. {item.pageNumber}</span>
                  </div>
                )}
                <div className="text-base whitespace-pre-wrap">{item.content}</div>
                <div className="text-muted-foreground mt-2 text-xs">
                  {new Date(item.createdAt).toLocaleString('ko-KR')}
                </div>
              </div>
            ))
          ) : (
            <div className="text-muted-foreground text-center py-8">
              아직 메모가 없습니다.
              <br />
              독서 중 떠오르는 생각을 기록해보세요!
            </div>
          )}
        </div>

        <form onSubmit={onSubmit} className="space-y-3 border-t pt-4">
          <div className="flex items-center gap-2">
            <label className="text-sm text-muted-foreground whitespace-nowrap">
              페이지
            </label>
            <input
              type="number"
              className="bg-muted w-20 rounded border px-2 py-1 text-sm"
              placeholder="선택"
              value={pageNumber}
              onChange={(e) => setPageNumber(e.target.value)}
              min={1}
            />
          </div>
          <textarea
            className="bg-muted h-[120px] w-full resize-none rounded-xl border p-4"
            placeholder="기록할 생각을 입력해주세요..."
            value={content}
            onChange={onChange}
            disabled={isPending}
          />
          <div className="flex justify-end">
            <Button variant="default" type="submit" disabled={isPending || !content.trim()}>
              {isPending ? '저장 중...' : '메모 저장'}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
