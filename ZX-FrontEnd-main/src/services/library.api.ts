import {
  libraryApi,
  LibraryBook,
  LibraryStatus,
  LibrarySearchParams,
  LibraryStats,
  BookTag,
  BookDetail
} from '@/lib/api';

export type BookStatus = 'PLAN_TO_READ' | 'READING' | 'COMPLETE' | 'DROPPED' | null;

export type BookInLibraryType = {
  _id: string;
  id: number;
  userId?: string;
  isbn13: string;
  bookId: number;
  title: string;
  author: string;
  cover: string;
  category?: string;
  genre?: string;
  spineColor?: string;
  itemPage: number;
  readPages: number;
  shelf?: number;
  order?: number;
  status?: BookStatus;
  isPlaceholder?: boolean;
  totalPages?: number;
  userRating?: number;
  progressPercent?: number;
  userMemo?: string;
  isFavorite?: boolean;
};

export type LibraryType = BookInLibraryType[];

// Backend LibraryBook을 프론트엔드 형식으로 변환
function transformLibraryBook(libraryBook: LibraryBook): BookInLibraryType {
  return {
    _id: libraryBook.id.toString(),
    id: libraryBook.id,
    bookId: libraryBook.bookId,
    isbn13: libraryBook.bookIsbn || libraryBook.bookId?.toString() || '',
    title: libraryBook.bookTitle || '제목 없음',
    author: libraryBook.bookAuthor || '저자 미상',
    cover: libraryBook.bookImageUrl || '',
    category: libraryBook.bookCategory,
    genre: libraryBook.bookGenre,
    itemPage: libraryBook.totalPages || 0,
    readPages: libraryBook.currentPage || 0,
    status: libraryBook.status as BookStatus,
    totalPages: libraryBook.totalPages,
    userRating: libraryBook.userRating,
    progressPercent: libraryBook.progressPercent,
    userMemo: libraryBook.userMemo,
    isFavorite: libraryBook.isFavorite,
  };
}

export async function getLibraryList(): Promise<LibraryType> {
  const response = await libraryApi.getBooks();
  console.log('Library API Response:', response);
  const transformed = response.content.map(transformLibraryBook);
  console.log('Transformed books:', transformed);
  return transformed;
}

export async function getLibrary(isbn13: string): Promise<BookInLibraryType | null> {
  try {
    // isbn13으로 라이브러리 책 조회
    const response = await libraryApi.getBooks();
    const libraryBook = response.content.find(
      (book) => book.bookIsbn === isbn13
    );
    if (!libraryBook) return null;
    return transformLibraryBook(libraryBook);
  } catch (error) {
    console.error('Failed to fetch library book:', error);
    return null;
  }
}

export async function getLibraryById(id: number): Promise<BookInLibraryType | null> {
  try {
    const response = await libraryApi.getBook(id);
    return transformLibraryBook(response);
  } catch (error) {
    console.error('Failed to fetch library book:', error);
    return null;
  }
}

export async function postLibrary(bookId: number, status: LibraryStatus = 'PLAN_TO_READ') {
  try {
    const response = await libraryApi.addBook(bookId, status);
    return transformLibraryBook(response);
  } catch (error) {
    console.error('Failed to add book to library:', error);
    throw error;
  }
}

export async function updateLibrary(
  id: number,
  data: {
    status?: LibraryStatus;
    currentPage?: number;
    userRating?: number;
    userMemo?: string;
    isFavorite?: boolean;
  }
) {
  try {
    const response = await libraryApi.updateBook(id, data);
    return transformLibraryBook(response);
  } catch (error) {
    console.error('Failed to update library book:', error);
    throw error;
  }
}

export async function deleteLibrary(id: number) {
  try {
    await libraryApi.deleteBook(id);
    return { success: true };
  } catch (error) {
    console.error('Failed to delete library book:', error);
    throw error;
  }
}

// 필터링된 목록 조회
export async function getLibraryByStatus(status: LibraryStatus): Promise<LibraryType> {
  const response = await libraryApi.getBooks({ status });
  return response.content.map(transformLibraryBook);
}

// ============ New DOKHU 2.0 Functions ============

// 검색 및 필터링
export async function searchLibrary(params: LibrarySearchParams): Promise<LibraryType> {
  try {
    const response = await libraryApi.search(params);
    return response.map(transformLibraryBook);
  } catch (error) {
    console.error('Failed to search library:', error);
    return [];
  }
}

// 서재 통계
export async function getLibraryStats(): Promise<LibraryStats | null> {
  try {
    return await libraryApi.getStats();
  } catch (error) {
    console.error('Failed to get library stats:', error);
    return null;
  }
}

// 즐겨찾기 토글
export async function toggleFavorite(id: number): Promise<BookInLibraryType | null> {
  try {
    const response = await libraryApi.toggleFavorite(id);
    return transformLibraryBook(response);
  } catch (error) {
    console.error('Failed to toggle favorite:', error);
    return null;
  }
}

// 카테고리 목록
export async function getCategories(): Promise<string[]> {
  try {
    return await libraryApi.getCategories();
  } catch (error) {
    console.error('Failed to get categories:', error);
    return [];
  }
}

// ============ Book Detail Functions ============

export async function getBookDetail(id: number): Promise<BookDetail | null> {
  try {
    return await libraryApi.getBookDetail(id);
  } catch (error) {
    console.error('Failed to get book detail:', error);
    return null;
  }
}

// ============ Tag Functions ============

export async function getTags(libraryBookId: number): Promise<BookTag[]> {
  try {
    return await libraryApi.getTags(libraryBookId);
  } catch (error) {
    console.error('Failed to get tags:', error);
    return [];
  }
}

export async function addTag(libraryBookId: number, tagName: string, tagColor?: string): Promise<BookTag | null> {
  try {
    return await libraryApi.addTag(libraryBookId, tagName, tagColor);
  } catch (error) {
    console.error('Failed to add tag:', error);
    return null;
  }
}

export async function removeTag(libraryBookId: number, tagId: number): Promise<boolean> {
  try {
    await libraryApi.removeTag(libraryBookId, tagId);
    return true;
  } catch (error) {
    console.error('Failed to remove tag:', error);
    return false;
  }
}

export async function getAllUserTags(): Promise<string[]> {
  try {
    return await libraryApi.getAllUserTags();
  } catch (error) {
    console.error('Failed to get all user tags:', error);
    return [];
  }
}
