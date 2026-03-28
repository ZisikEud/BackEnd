'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BookOpen,
  Calendar,
  CheckCircle,
  Clock,
  Bookmark,
  Star,
  RotateCcw,
  Tag,
  Plus,
  X,
} from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { libraryApi, LibraryStatus, BookTag } from '@/lib/api';
import { cn } from '@/lib/utils';
import { BookInLibraryType, getTags, addTag, removeTag } from '@/services/library.api';

interface Props {
  book: BookInLibraryType;
  isbn13: string;
}

const STATUS_OPTIONS: { value: LibraryStatus; label: string; icon: React.ReactNode }[] = [
  { value: 'PLAN_TO_READ', label: '읽을 예정', icon: <Bookmark className="h-4 w-4" /> },
  { value: 'READING', label: '읽는 중', icon: <BookOpen className="h-4 w-4" /> },
  { value: 'COMPLETE', label: '완독', icon: <CheckCircle className="h-4 w-4" /> },
];

const TAG_COLORS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6',
  '#3b82f6', '#8b5cf6', '#ec4899', '#6b7280',
];

export default function BookDetailCard({ book, isbn13 }: Props) {
  const queryClient = useQueryClient();
  const [currentPage, setCurrentPage] = useState(book.readPages?.toString() || '');
  const [rating, setRating] = useState(book.userRating || 0);
  const [newTagName, setNewTagName] = useState('');
  const [selectedColor, setSelectedColor] = useState(TAG_COLORS[0]);
  const [showTagInput, setShowTagInput] = useState(false);

  const progress = book.totalPages
    ? Math.round((book.readPages / book.totalPages) * 100)
    : 0;

  // 태그 조회
  const { data: tags = [] } = useQuery<BookTag[]>({
    queryKey: ['tags', book.id],
    queryFn: () => getTags(book.id),
    staleTime: 5 * 60 * 1000,
  });

  // 태그 추가
  const { mutate: mutateAddTag, isPending: isAddingTag } = useMutation({
    mutationFn: () => addTag(book.id, newTagName, selectedColor),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags', book.id] });
      setNewTagName('');
      setShowTagInput(false);
    },
  });

  // 태그 삭제
  const { mutate: mutateRemoveTag } = useMutation({
    mutationFn: (tagId: number) => removeTag(book.id, tagId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags', book.id] });
    },
  });

  const { mutate: updateStatus, isPending: isUpdatingStatus } = useMutation({
    mutationFn: (status: LibraryStatus) =>
      libraryApi.updateBook(book.id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
      queryClient.invalidateQueries({ queryKey: ['library', isbn13] });
    },
  });

  const { mutate: updatePage, isPending: isUpdatingPage } = useMutation({
    mutationFn: (page: number) =>
      libraryApi.updateBook(book.id, { currentPage: page }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
      queryClient.invalidateQueries({ queryKey: ['library', isbn13] });
    },
  });

  const { mutate: updateRating, isPending: isUpdatingRating } = useMutation({
    mutationFn: (userRating: number) =>
      libraryApi.updateBook(book.id, { userRating }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
      queryClient.invalidateQueries({ queryKey: ['library', isbn13] });
    },
  });

  const { mutate: startReread, isPending: isStartingReread } = useMutation({
    mutationFn: () => libraryApi.startReread(book.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library'] });
      queryClient.invalidateQueries({ queryKey: ['library', isbn13] });
      setCurrentPage('0');
    },
  });

  const handlePageSave = () => {
    const page = parseInt(currentPage);
    if (isNaN(page) || page < 0) return;
    updatePage(page);
  };

  const handleRatingClick = (value: number) => {
    const newRating = rating === value ? 0 : value;
    setRating(newRating);
    updateRating(newRating);
  };

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-6 space-y-6">
      {/* 읽기 상태 */}
      <div>
        <h3 className="text-sm font-medium text-slate-400 mb-3">읽기 상태</h3>
        <div className="flex gap-2">
          {STATUS_OPTIONS.map((option) => (
            <Button
              key={option.value}
              variant={book.status === option.value ? 'default' : 'outline'}
              size="sm"
              className={cn(
                'flex-1 gap-2',
                book.status === option.value && 'bg-orange-500 hover:bg-orange-600'
              )}
              onClick={() => updateStatus(option.value)}
              disabled={isUpdatingStatus}
            >
              {option.icon}
              {option.label}
            </Button>
          ))}
        </div>
        {/* 재독 버튼 - 완독 상태일 때만 표시 */}
        {book.status === 'COMPLETE' && (
          <Button
            variant="outline"
            size="sm"
            className="mt-3 w-full gap-2 border-blue-500/50 text-blue-400 hover:bg-blue-500/10"
            onClick={() => {
              if (confirm('재독을 시작하시겠습니까? 진행률이 초기화됩니다.')) {
                startReread();
              }
            }}
            disabled={isStartingReread}
          >
            <RotateCcw className="h-4 w-4" />
            {isStartingReread ? '재독 시작 중...' : '재독 시작하기'}
          </Button>
        )}
      </div>

      {/* 읽기 진행률 */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-slate-400">읽기 진행률</h3>
          <span className="text-sm text-slate-300">{progress}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-700">
          <div
            className="h-full bg-gradient-to-r from-orange-500 to-orange-400 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-3 flex items-center gap-2">
          <input
            type="number"
            value={currentPage}
            onChange={(e) => setCurrentPage(e.target.value)}
            className="w-20 rounded border border-slate-600 bg-slate-700 px-2 py-1 text-center text-sm"
            placeholder="현재"
            min={0}
            max={book.totalPages}
          />
          <span className="text-slate-400">/</span>
          <span className="text-slate-300">{book.totalPages || '?'} 페이지</span>
          <Button
            size="sm"
            variant="outline"
            onClick={handlePageSave}
            disabled={isUpdatingPage}
            className="ml-auto"
          >
            {isUpdatingPage ? '저장 중...' : '저장'}
          </Button>
        </div>
      </div>

      {/* 평점 */}
      <div>
        <h3 className="text-sm font-medium text-slate-400 mb-3">내 평점</h3>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              onClick={() => handleRatingClick(value)}
              disabled={isUpdatingRating}
              className="p-1 transition-transform hover:scale-110"
            >
              <Star
                className={cn(
                  'h-6 w-6 transition-colors',
                  value <= rating
                    ? 'fill-yellow-400 text-yellow-400'
                    : 'text-slate-600'
                )}
              />
            </button>
          ))}
          {rating > 0 && (
            <span className="ml-2 text-lg font-semibold text-yellow-400">
              {rating}.0
            </span>
          )}
        </div>
      </div>

      {/* 태그 */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-slate-400 flex items-center gap-2">
            <Tag className="h-4 w-4" />
            태그
          </h3>
          {!showTagInput && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowTagInput(true)}
              className="h-7 text-xs"
            >
              <Plus className="h-3 w-3 mr-1" />
              추가
            </Button>
          )}
        </div>

        {/* 태그 목록 */}
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag.id}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium text-white"
              style={{ backgroundColor: tag.tagColor || '#6b7280' }}
            >
              {tag.tagName}
              <button
                onClick={() => mutateRemoveTag(tag.id)}
                className="ml-1 hover:opacity-70"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
          {tags.length === 0 && !showTagInput && (
            <span className="text-xs text-slate-500">태그가 없습니다</span>
          )}
        </div>

        {/* 태그 입력 */}
        {showTagInput && (
          <div className="mt-3 space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                placeholder="태그 이름"
                className="flex-1 rounded border border-slate-600 bg-slate-700 px-3 py-1 text-sm"
                maxLength={20}
              />
              <Button
                size="sm"
                onClick={() => mutateAddTag()}
                disabled={!newTagName.trim() || isAddingTag}
              >
                {isAddingTag ? '...' : '추가'}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setShowTagInput(false);
                  setNewTagName('');
                }}
              >
                취소
              </Button>
            </div>
            {/* 색상 선택 */}
            <div className="flex gap-1">
              {TAG_COLORS.map((color) => (
                <button
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  className={cn(
                    'h-6 w-6 rounded-full transition-transform',
                    selectedColor === color && 'ring-2 ring-white ring-offset-2 ring-offset-slate-800 scale-110'
                  )}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 독서 정보 */}
      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-700">
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Calendar className="h-4 w-4" />
          <span>등록일: {book._id ? new Date().toLocaleDateString('ko-KR') : '-'}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Clock className="h-4 w-4" />
          <span>총 페이지: {book.totalPages || '-'}</span>
        </div>
      </div>
    </div>
  );
}
