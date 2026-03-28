import { bookApi, Book } from '@/lib/api';
import { BookListResponse, BookLookUpResponse, BookSearchResponse } from '@/types/aladin.type';

type FetchBookSearchProxyType = {
  query: string;
  queryType?: 'Keyword' | 'Title' | 'Author' | 'Publisher';
  start?: number;
  maxResults?: number;
};

// 백엔드 Book을 Aladin 형식으로 변환
function transformBookToAladin(book: Book): BookSearchResponse {
  return {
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
    cover: book.imageUrl || book.coverUrl || '',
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
    // 백엔드 ID 저장
    backendBookId: book.id,
  };
}

const fetchBookSearchProxy = async ({
  query,
  queryType = 'Keyword',
  start = 1,
  maxResults = 12,
}: FetchBookSearchProxyType): Promise<BookListResponse | undefined> => {
  if (!query) throw new Error('query is not defined');

  try {
    const page = Math.ceil(start / maxResults);
    const response = await bookApi.search(query, page, maxResults);

    return {
      version: '20131101',
      title: 'Search Results',
      link: '',
      pubDate: new Date().toISOString(),
      totalResults: response.totalElements,
      startIndex: start,
      itemsPerPage: maxResults,
      query: query,
      searchCategoryId: 0,
      searchCategoryName: '',
      item: response.content.map(transformBookToAladin),
    };
  } catch (error) {
    console.error('Book search error:', error);
    return undefined;
  }
};

const fetchBookDetailProxy = async (
  isbn13: string,
): Promise<BookLookUpResponse | null> => {
  try {
    const book = await bookApi.getByIsbn(isbn13);
    return transformBookToAladin(book) as BookLookUpResponse;
  } catch {
    // 책을 찾을 수 없는 경우 null 반환 (에러 로깅 생략)
    return null;
  }
};

// 백엔드 책 ID로 조회
const fetchBookById = async (id: number): Promise<Book | undefined> => {
  try {
    return await bookApi.getById(id);
  } catch (error) {
    console.error('Book fetch error:', error);
    return undefined;
  }
};

const BOOK_LIST_QUERY_KEY = ['books', 'recommendeds'];

async function fetchBookListProxy(): Promise<BookListResponse> {
  try {
    const response = await bookApi.search('', 1, 12);
    return {
      version: '20131101',
      title: 'Book List',
      link: '',
      pubDate: new Date().toISOString(),
      totalResults: response.totalElements,
      startIndex: 1,
      itemsPerPage: 12,
      query: '',
      searchCategoryId: 0,
      searchCategoryName: '',
      item: response.content.map(transformBookToAladin),
    };
  } catch (error) {
    console.error('Book list error:', error);
    return {
      version: '20131101',
      title: 'Book List',
      link: '',
      pubDate: new Date().toISOString(),
      totalResults: 0,
      startIndex: 1,
      itemsPerPage: 12,
      query: '',
      searchCategoryId: 0,
      searchCategoryName: '',
      item: [],
    };
  }
}

export {
  fetchBookSearchProxy,
  fetchBookDetailProxy,
  fetchBookById,
  fetchBookListProxy,
  BOOK_LIST_QUERY_KEY,
};
