'use client';

import { useQuery } from '@tanstack/react-query';
import { BookPlus, Search } from 'lucide-react';
import { useSearchParams } from 'next/navigation';

import SearchField from '@/components/SearchField';
import { fetchBookSearchProxy } from '@/lib/aladin.api';
import { bookApi } from '@/lib/api';

import BookCase from '../_components/BookCase';

export default function SearchBookPage() {
  const searchParams = useSearchParams();
  const query = searchParams.get('keyword');
  const isEnabledQuery = !!query && query.length > 1;

  // 검색 결과
  const { data: searchResults, isLoading: isSearching } = useQuery({
    queryKey: ['books', 'search', query],
    queryFn: async () => fetchBookSearchProxy({ query: query || '' }),
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    enabled: isEnabledQuery,
  });

  // DB의 모든 책 목록 (검색어 없을 때)
  const { data: allBooks, isLoading: isLoadingAll } = useQuery({
    queryKey: ['books', 'all'],
    queryFn: async () => {
      const response = await bookApi.search('', 1, 50);
      return response.content.map((book) => ({
        title: book.title,
        link: '',
        author: book.author,
        pubDate: '',
        description: '',
        isbn: book.isbn,
        isbn13: book.isbn,
        itemId: book.id,
        priceSales: 0,
        priceStandard: 0,
        mallType: 'BOOK',
        stockStatus: '',
        mileage: 0,
        cover: book.coverUrl || '',
        categoryId: 0,
        categoryName: book.category || '',
        publisher: book.publisher || '',
        salesPoint: 0,
        adult: false,
        fixedPrice: false,
        customerReviewRank: 0,
        subInfo: {
          itemPage: book.totalPages || 0,
        },
        backendBookId: book.id,
      }));
    },
    staleTime: 5 * 60 * 1000,
    enabled: !isEnabledQuery,
  });

  const isLoading = isEnabledQuery ? isSearching : isLoadingAll;
  const books = isEnabledQuery ? searchResults?.item : allBooks;

  return (
    <main className="m-auto max-w-[920px] p-4">
      <div className="flex justify-center pb-5">
        <SearchField
          defaultText={query}
          placeholder="책 제목, 저자, 장르를 입력해주세요..."
        />
      </div>

      {/* 헤더 */}
      <div className="mb-4 flex items-center gap-2">
        {isEnabledQuery ? (
          <>
            <Search className="h-5 w-5" />
            <h2 className="text-lg font-medium">
              &quot;{query}&quot; 검색 결과
            </h2>
          </>
        ) : (
          <>
            <BookPlus className="h-5 w-5" />
            <h2 className="text-lg font-medium">서재에 추가할 책을 선택하세요</h2>
          </>
        )}
      </div>

      {/* 책 목록 */}
      {isLoading && (
        <div className="flex h-40 items-center justify-center">로딩중...</div>
      )}

      {!isLoading && books && books.length > 0 && <BookCase books={books} />}

      {!isLoading && (!books || books.length === 0) && (
        <div className="flex h-40 flex-col items-center justify-center text-muted-foreground">
          {isEnabledQuery ? (
            <p>검색 결과가 없습니다.</p>
          ) : (
            <p>등록된 책이 없습니다.</p>
          )}
        </div>
      )}
    </main>
  );
}
