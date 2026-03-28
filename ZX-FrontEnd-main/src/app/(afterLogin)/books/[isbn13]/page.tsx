'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  BookOpen,
  FileText,
  Focus,
  PlusIcon,
  Trash2,
  User,
  Building2,
  Hash,
} from 'lucide-react';
import Link from 'next/link';
import { notFound, useParams, useRouter } from 'next/navigation';
import { useMemo } from 'react';

import { ImageWithFallback } from '@/components/ImageWithFallback';
import { Button } from '@/components/ui/button';
import { fetchBookDetailProxy } from '@/lib/aladin.api';
import Validator from '@/lib/Validator';
import {
  BookInLibraryType,
  deleteLibrary,
  getLibrary,
  LibraryType,
  postLibrary,
} from '@/services/library.api';
import { BookSearchResponse } from '@/types/aladin.type';

import BookDetailCard from './_components/BookDetailCard';

export default function BookDetailPage() {
  const { isbn13 } = useParams();
  const queryClient = useQueryClient();
  const router = useRouter();

  // ISBN13 유효성 검사
  const isValidIsbn = useMemo(() => {
    if (typeof isbn13 !== 'string') return false;
    // 예약된 경로 체크
    const reservedPaths = ['flow', 'report', 'search', 'add'];
    if (reservedPaths.includes(isbn13.toLowerCase())) return false;
    // ISBN13 형식 검사 (13자리 숫자)
    return /^\d{13}$/.test(isbn13);
  }, [isbn13]);

  const { data: bookInLibrary, isLoading: isBookInLibraryLoading } =
    useQuery<BookInLibraryType | null>({
      queryKey: ['library', isbn13],
      queryFn: async () => getLibrary(isbn13 as string),
      enabled: isValidIsbn,
      staleTime: 5 * 60 * 1000,
      initialData: () => {
        if (typeof isbn13 !== 'string') return undefined;
        const libraryQuery = queryClient.getQueryData<LibraryType>(['library']);
        if (!libraryQuery) return undefined;
        const foundBook = libraryQuery.find((b) => b.isbn13 === isbn13);
        return foundBook || undefined;
      },
      initialDataUpdatedAt: () => {
        return queryClient.getQueryState(['library'])?.dataUpdatedAt;
      },
    });

  const { data: book, isLoading: isBookLoading } = useQuery<
    BookSearchResponse | null
  >({
    queryKey: ['book', isbn13],
    queryFn: async () => {
      if (typeof isbn13 !== 'string') return null;
      return await fetchBookDetailProxy(isbn13);
    },
    staleTime: 30 * 60 * 1000,
    enabled: isValidIsbn,
    retry: false,
  });

  const { mutate: mutatePostLibrary, isPending: isAdding } = useMutation({
    mutationFn: async (book: BookSearchResponse) => {
      const bookId = book.backendBookId || book.itemId;
      return postLibrary(bookId, 'PLAN_TO_READ');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
      queryClient.invalidateQueries({ queryKey: ['library', isbn13] });
      // 서재로 이동
      router.push('/books');
    },
    onError: (error: Error) => {
      const message = error.message || '서재에 추가하는데 실패했습니다.';
      alert(message);
    },
  });

  const { mutate: mutateDeleteLibrary, isPending: isDeleting } = useMutation({
    mutationFn: async () => {
      if (!bookInLibrary) throw new Error('Book not in library');
      return deleteLibrary(bookInLibrary.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
      queryClient.invalidateQueries({ queryKey: ['library', isbn13] });
    },
    onError: (error) => {
      console.error('Failed to remove book from library:', error);
      alert('서재에서 제거하는데 실패했습니다.');
    },
  });

  // 유효하지 않은 ISBN이면 404
  if (!isValidIsbn) {
    return notFound();
  }

  if (isBookLoading) {
    return (
      <main className="flex min-h-dvh items-center justify-center">
        <div className="text-slate-400">로딩중...</div>
      </main>
    );
  }

  if (!book) return notFound();

  const title = book.title.split('-')[0].trim();
  const author = book.author.split(',')[0].replace('(지은이)', '').trim();
  const categorys = book.categoryName ? book.categoryName.split('>') : [];
  const cover = book.cover?.replace('cover200', 'cover500') || '';
  const isInLibrary = !isBookInLibraryLoading && bookInLibrary;

  return (
    <main className="mx-auto max-w-5xl p-6">
      {/* 뒤로가기 */}
      <Button
        variant="ghost"
        onClick={() => router.back()}
        className="mb-6 text-slate-400 hover:text-white"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        뒤로가기
      </Button>

      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        {/* 왼쪽: 책 표지 및 액션 버튼 */}
        <div className="space-y-4">
          {/* 책 표지 */}
          <div className="relative aspect-[2/3] w-full overflow-hidden rounded-lg shadow-xl">
            {cover ? (
              <ImageWithFallback src={cover} alt={title} />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-slate-800">
                <BookOpen className="h-16 w-16 text-slate-600" />
              </div>
            )}
          </div>

          {/* 서재 추가/제거 버튼 */}
          {!isInLibrary ? (
            <Button
              className="w-full gap-2 py-6"
              onClick={() => mutatePostLibrary(book)}
              disabled={isAdding}
            >
              <PlusIcon className="h-5 w-5" />
              {isAdding ? '추가 중...' : '서재에 추가하기'}
            </Button>
          ) : (
            <Button
              variant="outline"
              className="w-full gap-2 py-6 border-red-500/50 text-red-400 hover:bg-red-500/10 hover:text-red-300"
              onClick={() => {
                if (confirm('정말 서재에서 제거하시겠습니까?')) {
                  mutateDeleteLibrary();
                }
              }}
              disabled={isDeleting}
            >
              <Trash2 className="h-5 w-5" />
              {isDeleting ? '제거 중...' : '서재에서 제거'}
            </Button>
          )}

          {/* 액션 버튼들 */}
          {isInLibrary && (
            <div className="grid grid-cols-2 gap-2">
              <Link href={`/books/flow/${isbn13}`} className="block">
                <Button
                  variant="default"
                  className="w-full gap-2 bg-orange-500 hover:bg-orange-600"
                >
                  <Focus className="h-4 w-4" />
                  집중 시작
                </Button>
              </Link>
              <Link href={`/books/report/${isbn13}`} className="block">
                <Button variant="outline" className="w-full gap-2">
                  <FileText className="h-4 w-4" />
                  독서 노트
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* 오른쪽: 책 정보 */}
        <div className="space-y-6">
          {/* 제목 및 저자 */}
          <div>
            {categorys.length > 0 && (
              <span className="inline-block rounded-full bg-slate-700 px-3 py-1 text-xs text-slate-300 mb-3">
                {categorys[categorys.length - 1]}
              </span>
            )}
            <h1 className="text-3xl font-bold lg:text-4xl">{title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-slate-400">
              <span className="flex items-center gap-1">
                <User className="h-4 w-4" />
                {author}
              </span>
              {book.publisher && (
                <span className="flex items-center gap-1">
                  <Building2 className="h-4 w-4" />
                  {book.publisher}
                </span>
              )}
              {book.isbn13 && (
                <span className="flex items-center gap-1">
                  <Hash className="h-4 w-4" />
                  {book.isbn13}
                </span>
              )}
            </div>
          </div>

          {/* 서재에 있을 때만 상세 카드 표시 */}
          {isInLibrary && bookInLibrary && (
            <BookDetailCard book={bookInLibrary} isbn13={isbn13 as string} />
          )}

          {/* 서재에 없을 때 안내 */}
          {!isInLibrary && (
            <div className="rounded-xl border border-dashed border-slate-600 bg-slate-800/30 p-8 text-center">
              <BookOpen className="mx-auto h-12 w-12 text-slate-600 mb-4" />
              <p className="text-slate-400 mb-2">
                서재에 추가하면 더 많은 기능을 이용할 수 있어요!
              </p>
              <ul className="text-sm text-slate-500 space-y-1">
                <li>• 집중 모드로 독서 시간 기록</li>
                <li>• 독서 노트 작성</li>
                <li>• 읽기 진행률 관리</li>
                <li>• 나만의 평점 등록</li>
              </ul>
            </div>
          )}

          {/* 책 설명 */}
          <div className="rounded-xl border border-slate-700 bg-slate-800/30 p-6">
            <h3 className="flex items-center gap-2 text-lg font-semibold mb-4">
              <BookOpen className="h-5 w-5 text-orange-400" />
              책 소개
            </h3>
            <p className="text-slate-300 leading-relaxed whitespace-pre-line">
              {book.description || '책 소개가 없습니다.'}
            </p>
          </div>

          {/* 책 정보 테이블 */}
          <div className="rounded-xl border border-slate-700 bg-slate-800/30 p-6">
            <h3 className="text-lg font-semibold mb-4">상세 정보</h3>
            <dl className="grid grid-cols-2 gap-4 text-sm">
              {book.publisher && (
                <>
                  <dt className="text-slate-500">출판사</dt>
                  <dd className="text-slate-300">{book.publisher}</dd>
                </>
              )}
              {book.pubDate && (
                <>
                  <dt className="text-slate-500">출판일</dt>
                  <dd className="text-slate-300">{book.pubDate}</dd>
                </>
              )}
              {book.subInfo?.itemPage && (
                <>
                  <dt className="text-slate-500">페이지</dt>
                  <dd className="text-slate-300">{book.subInfo.itemPage}쪽</dd>
                </>
              )}
              {book.isbn13 && (
                <>
                  <dt className="text-slate-500">ISBN</dt>
                  <dd className="text-slate-300">{book.isbn13}</dd>
                </>
              )}
              {book.priceStandard > 0 && (
                <>
                  <dt className="text-slate-500">정가</dt>
                  <dd className="text-slate-300">
                    {book.priceStandard.toLocaleString()}원
                  </dd>
                </>
              )}
            </dl>
          </div>
        </div>
      </div>
    </main>
  );
}
