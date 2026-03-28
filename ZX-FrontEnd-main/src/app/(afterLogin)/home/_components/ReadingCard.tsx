'use client';

import { Book, BookPlus, CheckCircle, Play } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { homeApi, LibraryBook } from '@/lib/api';

type CardState = 'add' | 'reading' | 'complete';

export default function ReadingCard() {
  const [currentBook, setCurrentBook] = useState<LibraryBook | null>(null);
  const [loading, setLoading] = useState(true);
  const [cardState, setCardState] = useState<CardState>('add');

  useEffect(() => {
    const fetchReadingCard = async () => {
      try {
        const data = await homeApi.getReadingCard();
        if (data && data.currentlyReading && data.currentlyReading.length > 0) {
          const book = data.currentlyReading[0];
          setCurrentBook(book);
          setCardState((book.progressPercent || 0) >= 100 ? 'complete' : 'reading');
        } else {
          setCardState('add');
        }
      } catch (error) {
        console.error('Failed to fetch reading card:', error);
        setCardState('add');
      } finally {
        setLoading(false);
      }
    };

    fetchReadingCard();
  }, []);

  if (loading) {
    return (
      <div className="bg-background-secondary border-border-primary flex h-64 items-center justify-center rounded-xs border p-6">
        <div className="text-text-neutral-tertiary text-sm">로딩 중...</div>
      </div>
    );
  }

  // 책 추가 상태
  if (cardState === 'add') {
    return (
      <div className="bg-background-secondary border-border-primary flex flex-col items-center justify-center gap-4 rounded-xs border p-8">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
          <BookPlus className="h-8 w-8 text-gray-400" />
        </div>
        <div className="text-center">
          <p className="text-text-neutral-primary text-base font-medium">
            현재 읽고 있는 책이 없습니다
          </p>
          <p className="text-text-neutral-tertiary text-sm">
            서재에서 책을 추가해보세요
          </p>
        </div>
        <Link href="/books">
          <Button>
            <BookPlus className="mr-2 h-4 w-4" />
            책 추가하기
          </Button>
        </Link>
      </div>
    );
  }

  // 읽는 중 또는 완료 상태
  return (
    <div className="bg-background-secondary border-border-primary flex flex-col gap-4 rounded-xs border p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Book className="h-4 w-4 text-blue-500" />
          <span className="text-text-neutral-secondary text-xs">
            {cardState === 'complete' ? '완독한 책' : '읽고 있는 책'}
          </span>
        </div>
        {cardState === 'complete' && (
          <div className="flex items-center gap-1 text-green-500">
            <CheckCircle className="h-4 w-4" />
            <span className="text-xs font-medium">완료!</span>
          </div>
        )}
      </div>

      {/* Book Info */}
      <div className="flex gap-4">
        <div className="relative h-32 w-24 flex-shrink-0 overflow-hidden rounded-md bg-gray-100 dark:bg-gray-800">
          {currentBook?.bookImageUrl ? (
            <Image
              fill
              className="object-cover"
              src={currentBook.bookImageUrl}
              alt={currentBook.bookTitle || ''}
              sizes="96px"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <Book className="h-8 w-8 text-gray-400" />
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col justify-between">
          <div>
            <h3 className="text-text-neutral-primary line-clamp-2 font-semibold">
              {currentBook?.bookTitle || '-'}
            </h3>
            <p className="text-text-neutral-tertiary text-sm">
              {currentBook?.bookAuthor || '-'}
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-text-neutral-tertiary">
                {currentBook?.currentPage || 0}페이지 / {currentBook?.totalPages || '?'}페이지
              </span>
              <span className="text-text-neutral-secondary font-medium">
                {currentBook?.progressPercent || 0}%
              </span>
            </div>
            <Progress value={currentBook?.progressPercent || 0} className="h-2" />
          </div>
        </div>
      </div>

      {/* Action Button */}
      {cardState === 'reading' && currentBook && (
        <Link href={`/books/flow/${currentBook.id}`}>
          <Button className="w-full">
            <Play className="mr-2 h-4 w-4" />
            집중모드 시작
          </Button>
        </Link>
      )}
      {cardState === 'complete' && currentBook && (
        <Link href={`/books/${currentBook.id}`}>
          <Button variant="outline" className="w-full">
            독서 노트 작성하기
          </Button>
        </Link>
      )}
    </div>
  );
}
