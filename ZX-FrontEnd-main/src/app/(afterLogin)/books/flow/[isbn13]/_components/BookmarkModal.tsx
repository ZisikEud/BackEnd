import { useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'motion/react';
import { useState } from 'react';

import { libraryApi, flowApi } from '@/lib/api';
import { useModalStore } from '@/stores/useModalStore';

interface Props {
  isbn13: string;
  libraryBookId?: number;
  currentPage?: number;
  mode?: 'page' | 'bookmark';  // 페이지 저장 모드 또는 책갈피 추가 모드
}

export default function BookmarkModal({ isbn13, libraryBookId, currentPage, mode = 'page' }: Props) {
  const [pageInput, setPageInput] = useState(currentPage?.toString() || '');
  const [noteInput, setNoteInput] = useState('');
  const { close } = useModalStore();
  const queryClient = useQueryClient();

  // 페이지 저장 뮤테이션
  const { mutate: savePage, isPending: isSavingPage } = useMutation({
    mutationFn: async (page: number) => {
      if (!libraryBookId) return;
      return libraryApi.updateBook(libraryBookId, { currentPage: page });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
      queryClient.invalidateQueries({ queryKey: ['flow', isbn13] });
      close();
    },
    onError: () => {
      alert('페이지 저장에 실패했습니다.');
    },
  });

  // 책갈피 저장 뮤테이션
  const { mutate: saveBookmark, isPending: isSavingBookmark } = useMutation({
    mutationFn: async ({ page, note }: { page: number; note?: string }) => {
      if (!libraryBookId) return;
      return flowApi.createBookmark(libraryBookId, page, note);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookmarks', libraryBookId] });
      close();
    },
    onError: () => {
      alert('책갈피 저장에 실패했습니다.');
    },
  });

  const isPending = isSavingPage || isSavingBookmark;

  const handleSave = () => {
    const page = parseInt(pageInput);
    if (isNaN(page) || page < 1) {
      alert('올바른 페이지 번호를 입력해주세요.');
      return;
    }

    if (mode === 'bookmark') {
      saveBookmark({ page, note: noteInput || undefined });
    } else {
      savePage(page);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    }
  };

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/70">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className={`w-[400px] border border-zinc-800 bg-zinc-950 p-8`}
      >
        <h3
          className={`mb-2 text-center text-sm tracking-wider text-zinc-400 uppercase`}
        >
          {mode === 'bookmark' ? '책갈피 추가' : '현재 읽고 있는 페이지'}
        </h3>
        <p className="mb-6 text-center text-xs text-zinc-600">
          {mode === 'bookmark'
            ? '기억하고 싶은 페이지를 책갈피로 저장하세요'
            : '집중 모드를 시작하기 전에 현재 페이지를 입력해주세요'}
        </p>

        <input
          type="number"
          value={pageInput}
          onChange={(e) => setPageInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className={`mb-4 w-full border border-zinc-800 bg-transparent px-4 py-3 text-center text-2xl text-zinc-100 placeholder-zinc-600 transition-colors outline-none focus:border-orange-500`}
          placeholder="페이지 번호"
          min={1}
          autoFocus
        />

        {mode === 'bookmark' && (
          <input
            type="text"
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            className={`mb-6 w-full border border-zinc-800 bg-transparent px-4 py-3 text-center text-sm text-zinc-100 placeholder-zinc-600 transition-colors outline-none focus:border-orange-500`}
            placeholder="메모 (선택사항)"
          />
        )}

        {mode === 'page' && <div className="mb-2" />}

        <div className="flex gap-3">
          <button
            onClick={close}
            disabled={isPending}
            className={`flex-1 py-3 text-xs tracking-wider text-zinc-600 uppercase transition-colors hover:text-zinc-400 disabled:opacity-50`}
          >
            건너뛰기
          </button>
          <button
            onClick={handleSave}
            disabled={isPending || !pageInput}
            className="flex-1 border border-orange-500 bg-orange-500 py-3 text-xs font-bold tracking-wider text-black uppercase transition-colors hover:bg-orange-600 disabled:opacity-50"
          >
            {isPending ? '저장 중...' : '시작하기'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
