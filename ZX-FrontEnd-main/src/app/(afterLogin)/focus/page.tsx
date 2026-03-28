'use client';

import { useQuery } from '@tanstack/react-query';
import { BookOpen, Clock, Play } from 'lucide-react';
import Link from 'next/link';

import PageContainer from '@/components/PageContainer';
import { Button } from '@/components/ui/button';
import { getLibraryByStatus, BookInLibraryType } from '@/services/library.api';
import { useAuthStore } from '@/store/authStore';

export default function FocusModePage() {
  const { isAuthenticated } = useAuthStore();

  const { data: readingBooks, isLoading } = useQuery({
    queryKey: ['library', 'READING'],
    queryFn: () => getLibraryByStatus('READING'),
    enabled: isAuthenticated,
  });

  if (!isAuthenticated) {
    return (
      <PageContainer as="main" className="flex min-h-dvh flex-col items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-slate-400">로그인이 필요합니다.</p>
          <Link href="/login" className="text-blue-400 hover:underline">
            로그인하기
          </Link>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer as="main" className="flex min-h-dvh flex-col gap-6 py-8">
      <header>
        <h1 className="text-3xl font-bold">집중 모드</h1>
        <p className="mt-2 text-slate-400">
          읽고 있는 책을 선택하여 집중 독서를 시작하세요.
        </p>
      </header>

      <section>
        <h2 className="mb-4 text-xl font-semibold flex items-center gap-2">
          <BookOpen className="h-5 w-5" />
          읽는 중인 책
        </h2>

        {isLoading ? (
          <div className="flex h-48 items-center justify-center">
            <div className="text-slate-400">로딩 중...</div>
          </div>
        ) : readingBooks && readingBooks.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {readingBooks.map((book: BookInLibraryType) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-slate-700 p-8 text-center">
            <p className="text-slate-400">읽고 있는 책이 없습니다.</p>
            <Link href="/books/search">
              <Button variant="outline" className="mt-4">
                책 추가하기
              </Button>
            </Link>
          </div>
        )}
      </section>
    </PageContainer>
  );
}

function BookCard({ book }: { book: BookInLibraryType }) {
  const progress = book.totalPages
    ? Math.round((book.readPages / book.totalPages) * 100)
    : 0;

  return (
    <div className="flex gap-4 rounded-lg border border-slate-700 bg-slate-800/50 p-4">
      {book.cover ? (
        <img
          src={book.cover}
          alt={book.title}
          className="h-32 w-24 rounded object-cover"
        />
      ) : (
        <div className="flex h-32 w-24 items-center justify-center rounded bg-slate-700 text-xs text-slate-400">
          표지 없음
        </div>
      )}

      <div className="flex flex-1 flex-col justify-between">
        <div>
          <h3 className="font-semibold line-clamp-2">{book.title}</h3>
          <p className="mt-1 text-sm text-slate-400 line-clamp-1">{book.author}</p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Clock className="h-4 w-4" />
            <span>
              {book.readPages || 0} / {book.totalPages || '?'} 페이지
            </span>
          </div>

          {book.totalPages && (
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-700">
              <div
                className="h-full bg-orange-500 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          <Link href={`/books/flow/${book.isbn13}`}>
            <Button size="sm" className="w-full gap-2">
              <Play className="h-4 w-4" />
              집중 시작
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
