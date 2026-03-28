'use client';

import { useQuery } from '@tanstack/react-query';
import { BookPlus, LayoutGrid, LibraryBig, Search, Star, X } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import PageContainer from '@/components/PageContainer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LibraryStatus } from '@/lib/api';
import { cn } from '@/lib/utils';
import {
  getLibraryList,
  getLibraryByStatus,
  searchLibrary,
  getLibraryStats,
} from '@/services/library.api';
import { useAuthStore } from '@/store/authStore';

import BookCase from './_components/BookCase';
import BookSpineCase from './_components/BookSpineCase';

type FilterType = 'ALL' | 'FAVORITE' | LibraryStatus;

export default function LibraryPage() {
  const [viewType, setViewType] = useState<'spine' | 'flat'>('spine');
  const [filter, setFilter] = useState<FilterType>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const { isAuthenticated } = useAuthStore();

  // 서재 통계
  const { data: stats } = useQuery({
    queryKey: ['library-stats'],
    queryFn: getLibraryStats,
    staleTime: 5 * 60 * 1000,
    enabled: isAuthenticated,
  });

  // 서재 목록
  const { data, isLoading, error } = useQuery({
    queryKey: ['library', filter, searchQuery],
    queryFn: async () => {
      if (searchQuery.trim()) {
        return searchLibrary({
          query: searchQuery,
          status: filter !== 'ALL' && filter !== 'FAVORITE' ? filter : undefined,
          isFavorite: filter === 'FAVORITE' ? true : undefined,
        });
      }
      if (filter === 'FAVORITE') {
        return searchLibrary({ isFavorite: true });
      }
      return filter === 'ALL' ? getLibraryList() : getLibraryByStatus(filter);
    },
    staleTime: 5 * 60 * 1000,
    enabled: isAuthenticated,
    retry: false,
  });

  const filterOptions: { value: FilterType; label: string; count?: number }[] = [
    { value: 'ALL', label: '전체', count: stats?.totalBooks },
    { value: 'READING', label: '읽는 중', count: stats?.readingCount },
    { value: 'COMPLETE', label: '완독', count: stats?.completeCount },
    { value: 'PLAN_TO_READ', label: '읽을 예정', count: stats?.planToReadCount },
    { value: 'DROPPED', label: '중단', count: stats?.droppedCount },
    { value: 'FAVORITE', label: '즐겨찾기', count: stats?.favoriteCount },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Query will automatically re-fetch due to searchQuery dependency
  };

  const clearSearch = () => {
    setSearchQuery('');
  };

  return (
    <PageContainer as="main" className="flex max-h-dvh flex-col gap-4">
      <header>
        <div className="flex justify-between">
          <h2 className="text-3xl/tight font-normal">서재</h2>
          <div className="flex gap-3">
            <Link href="/books/search">
              <Button variant="outline" size="sm">
                <BookPlus className="mr-2 h-4 w-4" />
                책 추가
              </Button>
            </Link>
            <Button
              variant="ghost"
              onClick={() => setViewType('spine')}
              className={cn([
                'rounded-sm p-2',
                viewType === 'spine'
                  ? 'stroke-icon-brand-secondary bg-background-secondary'
                  : '',
              ])}
            >
              <LibraryBig size={24} />
            </Button>
            <Button
              variant="ghost"
              onClick={() => setViewType('flat')}
              className={cn([
                'rounded-sm p-2',
                viewType === 'flat'
                  ? 'stroke-icon-brand-secondary bg-background-secondary'
                  : '',
              ])}
            >
              <LayoutGrid size={24} />
            </Button>
          </div>
        </div>

        {/* 검색 바 */}
        <form onSubmit={handleSearch} className="mt-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              type="text"
              placeholder="제목, 저자로 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-10"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={clearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </form>

        {/* 필터 탭 */}
        <div className="mt-4 flex flex-wrap gap-2">
          {filterOptions.map((option) => (
            <Button
              key={option.value}
              variant={filter === option.value ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter(option.value)}
              className="flex items-center gap-1"
            >
              {option.value === 'FAVORITE' && <Star className="h-3 w-3" />}
              {option.label}
              {option.count !== undefined && (
                <span className="ml-1 text-xs opacity-70">({option.count})</span>
              )}
            </Button>
          ))}
        </div>

        <div className="mt-2">
          <div className="text-text-neutral-tertiary text-sm">
            {searchQuery ? (
              <>
                &quot;{searchQuery}&quot; 검색 결과:&nbsp;
                <span className="text-text-neutral-primary font-medium">
                  {data?.length || 0}
                </span>
                권
              </>
            ) : (
              <>
                총&nbsp;
                <span className="text-text-neutral-primary font-medium">
                  {data?.length || 0}
                </span>
                권의 도서
              </>
            )}
          </div>
        </div>
      </header>

      {!isAuthenticated ? (
        <div className="flex h-64 w-full items-center justify-center text-slate-500">
          <div className="text-center">
            <p>로그인이 필요합니다.</p>
            <Link href="/login" className="text-blue-400 hover:underline">
              로그인하기
            </Link>
          </div>
        </div>
      ) : error ? (
        <div className="flex h-64 w-full items-center justify-center text-slate-500">
          <p>서재를 불러오는 중 오류가 발생했습니다.</p>
        </div>
      ) : viewType === 'spine' ? (
        <BookSpineCase books={data} isLoading={isLoading} />
      ) : (
        <BookCase books={data} navigateTo="flow" />
      )}
    </PageContainer>
  );
}
