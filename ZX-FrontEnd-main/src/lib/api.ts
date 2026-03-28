const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

interface FetchOptions extends RequestInit {
  skipAuth?: boolean;
}

export async function api<T>(
  endpoint: string,
  options: FetchOptions = {},
): Promise<T> {
  const { skipAuth, ...fetchOptions } = options;

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...fetchOptions,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...fetchOptions.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `HTTP ${response.status}`);
  }

  const text = await response.text();
  if (!text) return {} as T;
  return JSON.parse(text);
}

// ============ Auth API ============
export const authApi = {
  login: (accountId: string, password: string) =>
    api<{ message: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ accountId, password }),
    }),

  signup: (data: SignUpData) =>
    api<{ message: string }>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  logout: () =>
    api<{ message: string }>('/auth/logout', {
      method: 'POST',
    }),

  me: () => api<User>('/auth/me'),
};

// ============ Book API (로컬 DB) ============
export const bookApi = {
  search: (query: string, page = 1, size = 10) =>
    api<PageResponse<Book>>(`/api/books/search?query=${encodeURIComponent(query)}&page=${page}&size=${size}`),

  getByIsbn: (isbn: string) =>
    api<Book>(`/api/books/isbn/${isbn}`),

  getById: (id: number) =>
    api<Book>(`/api/books/${id}`),

  createManual: (data: CreateBookData) =>
    api<Book>('/api/books/manual', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// ============ Library API (서재) ============
export const libraryApi = {
  addBook: (bookId: number, status: LibraryStatus) =>
    api<LibraryBook>('/api/library/books', {
      method: 'POST',
      body: JSON.stringify({ bookId, status }),
    }),

  getBooks: (params: { status?: LibraryStatus; page?: number; size?: number } = {}) => {
    const queryParams = new URLSearchParams();
    if (params.status) queryParams.append('status', params.status);
    if (params.page !== undefined) queryParams.append('page', params.page.toString());
    if (params.size) queryParams.append('size', params.size.toString());
    const queryString = queryParams.toString();
    return api<PageResponse<LibraryBook>>(`/api/library/books${queryString ? `?${queryString}` : ''}`);
  },

  getBook: (id: number) =>
    api<LibraryBook>(`/api/library/books/${id}`),

  updateBook: (id: number, data: UpdateLibraryData) =>
    api<LibraryBook>(`/api/library/books/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteBook: (id: number) =>
    api<void>(`/api/library/books/${id}`, { method: 'DELETE' }),

  startReread: (id: number) =>
    api<LibraryBook>(`/api/library/books/${id}/reread`, { method: 'POST' }),

  // New DOKHU 2.0 APIs
  search: (params: LibrarySearchParams) => {
    const queryParams = new URLSearchParams();
    if (params.query) queryParams.append('query', params.query);
    if (params.status) queryParams.append('status', params.status);
    if (params.category) queryParams.append('category', params.category);
    if (params.isFavorite !== undefined) queryParams.append('isFavorite', params.isFavorite.toString());
    if (params.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params.sortDirection) queryParams.append('sortDirection', params.sortDirection);
    const queryString = queryParams.toString();
    return api<LibraryBook[]>(`/api/library/search${queryString ? `?${queryString}` : ''}`);
  },

  getStats: () =>
    api<LibraryStats>('/api/library/stats'),

  toggleFavorite: (id: number) =>
    api<LibraryBook>(`/api/library/books/${id}/favorite`, { method: 'POST' }),

  getCategories: () =>
    api<string[]>('/api/library/categories'),

  // Book Detail APIs
  getBookDetail: (id: number) =>
    api<BookDetail>(`/api/library/books/${id}/detail`),

  getTags: (id: number) =>
    api<BookTag[]>(`/api/library/books/${id}/tags`),

  addTag: (id: number, tagName: string, tagColor?: string) =>
    api<BookTag>(`/api/library/books/${id}/tags`, {
      method: 'POST',
      body: JSON.stringify({ tagName, tagColor }),
    }),

  removeTag: (libraryBookId: number, tagId: number) =>
    api<void>(`/api/library/books/${libraryBookId}/tags/${tagId}`, { method: 'DELETE' }),

  getAllUserTags: () =>
    api<string[]>('/api/library/books/tags/all'),
};

// ============ Flow API (집중모드) ============
export const flowApi = {
  startSession: (data: StartFlowData) =>
    api<FlowSession>('/api/flow/sessions/start', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getActiveSession: () =>
    api<FlowSession>('/api/flow/sessions/active'),

  endSession: (id: number, endPage?: number) =>
    api<FlowSession>(`/api/flow/sessions/${id}/end`, {
      method: 'POST',
      body: JSON.stringify({ endPage }),
    }),

  getSession: (id: number) =>
    api<FlowSession>(`/api/flow/sessions/${id}`),

  getSessionResult: (id: number) =>
    api<FlowSessionResult>(`/api/flow/sessions/${id}/result`),

  createMemo: (sessionId: number, content: string, pageNumber?: number) =>
    api<FlowMemo>(`/api/flow/sessions/${sessionId}/memos`, {
      method: 'POST',
      body: JSON.stringify({ content, pageNumber }),
    }),

  getMemos: (sessionId: number) =>
    api<FlowMemo[]>(`/api/flow/sessions/${sessionId}/memos`),

  // Bookmark APIs
  createBookmark: (userLibraryId: number, pageNumber: number, note?: string) =>
    api<Bookmark>('/api/flow/bookmarks', {
      method: 'POST',
      body: JSON.stringify({ userLibraryId, pageNumber, note }),
    }),

  getBookmarks: (userLibraryId: number) =>
    api<Bookmark[]>(`/api/flow/bookmarks?userLibraryId=${userLibraryId}`),

  deleteBookmark: (id: number) =>
    api<void>(`/api/flow/bookmarks/${id}`, { method: 'DELETE' }),
};

// ============ Note API (독서노트) ============
export const noteApi = {
  getNote: (libraryBookId: number) =>
    api<BookNote>(`/api/library/books/${libraryBookId}/note`),

  createNote: (libraryBookId: number, noteType: NoteType, content: string) =>
    api<BookNote>(`/api/library/books/${libraryBookId}/note`, {
      method: 'POST',
      body: JSON.stringify({ noteType, content }),
    }),

  updateNote: (libraryBookId: number, data: { noteType?: NoteType; content?: string }) =>
    api<BookNote>(`/api/library/books/${libraryBookId}/note`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  getNoteDetail: (libraryBookId: number) =>
    api<BookNoteDetail>(`/api/library/books/${libraryBookId}/note/detail`),

  createOrUpdateNoteDetail: (libraryBookId: number, noteType: NoteType, content: string) =>
    api<BookNoteDetail>(`/api/library/books/${libraryBookId}/note/detail`, {
      method: 'POST',
      body: JSON.stringify({ noteType, content }),
    }),
};

// ============ Statistics API (통계) ============
export const statisticsApi = {
  getSummary: () =>
    api<StatsSummary>('/api/statistics/summary'),

  getMonthly: async (year: number): Promise<MonthlyStats[]> => {
    const response = await api<MonthlyStatsResponse>(`/api/statistics/monthly?year=${year}`);
    return response.months;
  },

  getCalendar: (year: number, month: number) =>
    api<CalendarData>(`/api/statistics/calendar?year=${year}&month=${month}`),
};

// ============ Home API (홈) ============
export const homeApi = {
  getProfileCard: () =>
    api<ProfileCard>('/api/home/profile-card'),

  getLiteraryCard: () =>
    api<LiteraryCard>('/api/home/literary-card'),

  getReadingCard: () =>
    api<ReadingCard>('/api/home/reading-card'),

  getQuickAction: () =>
    api<QuickAction>('/api/home/quick-action'),
};

// ============ Mailbox API (우편함) ============
export const mailboxApi = {
  getNotices: (page = 0, size = 10) =>
    api<PageResponse<Mail>>(`/api/mailbox/notices?page=${page}&size=${size}`),

  getPersonalMail: (page = 0, size = 10) =>
    api<PageResponse<Mail>>(`/api/mailbox/mail?page=${page}&size=${size}`),

  getMail: (id: number) =>
    api<Mail>(`/api/mailbox/${id}`),

  markAsRead: (id: number) =>
    api<void>(`/api/mailbox/${id}/read`, { method: 'PATCH' }),

  deleteMail: (id: number) =>
    api<void>(`/api/mailbox/${id}`, { method: 'DELETE' }),

  sendFeedback: (subject: string, content: string) =>
    api<Feedback>('/api/mailbox/feedback', {
      method: 'POST',
      body: JSON.stringify({ subject, content }),
    }),

  getSummary: () =>
    api<MailboxSummary>('/api/mailbox/summary'),

  getUnreadCount: () =>
    api<number>('/api/mailbox/unread-count'),
};

// ============ Profile API (프로필) ============
export const profileApi = {
  get: () =>
    api<Profile>('/api/profile'),

  update: (data: UpdateProfileData) =>
    api<Profile>('/api/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
};

// ============ Types ============
export interface User {
  id: number;
  accountId: string;
  username: string;
  email: string;
}

export interface SignUpData {
  accountId: string;
  password: string;
  username?: string;
  email?: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  category?: string;
  genre?: string;
  publisher?: string;
  totalPages?: number;
  coverUrl?: string;
  imageUrl?: string;  // 백엔드 응답 필드명
}

export interface CreateBookData {
  title: string;
  author: string;
  isbn: string;
  category?: string;
  genre?: string;
  publisher?: string;
  totalPages?: number;
}

export type LibraryStatus = 'PLAN_TO_READ' | 'READING' | 'COMPLETE' | 'DROPPED';

export interface LibraryBook {
  id: number;
  bookId: number;
  bookIsbn?: string;
  bookTitle: string;
  bookAuthor: string;
  bookImageUrl?: string;
  bookCategory?: string;
  bookGenre?: string;
  totalPages?: number;
  status: LibraryStatus;
  currentPage?: number;
  userRating?: number;
  progressPercent?: number;
  rereadCount?: number;
  userMemo?: string;
  isFavorite?: boolean;
  registeredAt: string;
  startedAt?: string;
  completedAt?: string;
}

export interface UpdateLibraryData {
  status?: LibraryStatus;
  currentPage?: number;
  userRating?: number;
  userMemo?: string;
  isFavorite?: boolean;
}

export interface StartFlowData {
  userLibraryId: number;
  startPage?: number;
  videoUrl?: string;
}

export interface FlowSession {
  id: number;
  userLibraryId: number;
  startPage?: number;
  endPage?: number;
  startTime: string;
  endTime?: string;
  duration?: number;
  videoUrl?: string;
}

export interface FlowMemo {
  id: number;
  content: string;
  pageNumber?: number;
  createdAt: string;
}

export type NoteType = 'FREE' | 'TEMPLATE';

export interface BookNote {
  id: number;
  noteType: NoteType;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface StatsSummary {
  totalBooks: number;
  completedBooks: number;
  readingBooks: number;
  totalReadingTime: number;
  streakDays: number;
}

export interface MonthlyStats {
  month: number;
  booksCompleted: number;
  pagesRead: number;
  readingTime: number;
}

export interface MonthlyStatsResponse {
  year: number;
  months: MonthlyStats[];
  totalBooksYear: number;
}

export interface CalendarData {
  year: number;
  month: number;
  days: { date: string; hasReading: boolean; minutes: number }[];
}

export interface ProfileCard {
  nickname: string;
  profileImageUrl?: string;
  completedBooks: number;
  totalFocusTime: string;
  currentStreak: number;
}

export interface LiteraryCard {
  id: number;
  type: 'DAILY' | 'USER';
  content: string;
  author: string;
  source: string;
  displayDate: string;
}

export interface ReadingCard {
  currentlyReading: LibraryBook[];
  totalCount: number;
}

export interface Mail {
  id: number;
  title: string;
  content: string;
  type: 'NOTICE' | 'PERSONAL' | 'FEEDBACK_RESPONSE';
  isRead: boolean;
  createdAt: string;
}

export interface Profile {
  id: number;
  nickname: string;
  bio?: string;
  profileImageUrl?: string;
}

export interface UpdateProfileData {
  nickname?: string;
  bio?: string;
  profileImageUrl?: string;
}

// ============ New DOKHU 2.0 Types ============

export interface LibrarySearchParams {
  query?: string;
  status?: LibraryStatus;
  category?: string;
  isFavorite?: boolean;
  sortBy?: 'registeredAt' | 'title' | 'author' | 'progress';
  sortDirection?: 'asc' | 'desc';
}

export interface LibraryStats {
  totalBooks: number;
  planToReadCount: number;
  readingCount: number;
  completeCount: number;
  droppedCount: number;
  favoriteCount: number;
}

export interface BookTag {
  id: number;
  userLibraryId: number;
  tagName: string;
  tagColor?: string;
  createdAt: string;
}

export interface BookDetail {
  // Book info
  bookId: number;
  isbn?: string;
  title: string;
  author: string;
  category?: string;
  genre?: string;
  imageUrl?: string;
  description?: string;
  publisher?: string;
  publishedDate?: string;
  totalPages?: number;
  rating?: number;
  // User library info
  userLibraryId: number;
  status: LibraryStatus;
  currentPage?: number;
  userRating?: number;
  progressPercent?: number;
  userMemo?: string;
  isFavorite?: boolean;
  registeredAt: string;
  startedAt?: string;
  completedAt?: string;
  rereadCount?: number;
  // Tags
  tags: BookTag[];
  // Statistics
  totalReadingTime?: number;
  formattedReadingTime?: string;
  sessionCount?: number;
}

export interface Bookmark {
  id: number;
  userLibraryId: number;
  pageNumber: number;
  note?: string;
  createdAt: string;
}

export interface FlowSessionResult {
  sessionId: number;
  bookTitle: string;
  bookImageUrl?: string;
  startTime: string;
  endTime?: string;
  duration: string;
  startPage?: number;
  endPage?: number;
  pagesRead: number;
  progressPercent: number;
  memos: FlowMemo[];
  memoCount: number;
}

export interface QuickAction {
  currentlyReadingBookId?: number;
  currentlyReadingLibraryId?: number;
  currentlyReadingTitle?: string;
  hasActiveSession: boolean;
  activeSessionId?: number;
}

export interface BookNoteDetail {
  // Book info for header
  bookTitle: string;
  bookAuthor: string;
  bookImageUrl?: string;
  currentPage?: number;
  totalPages?: number;
  progressPercent?: number;
  // Note info
  noteId?: number;
  userLibraryId: number;
  noteType: NoteType;
  content: string;
  createdAt?: string;
  updatedAt?: string;
  // Flow memos
  flowMemos: FlowMemo[];
  flowMemoCount: number;
}

export interface MailboxSummary {
  unreadNoticeCount: number;
  unreadMailCount: number;
  totalUnreadCount: number;
  totalNoticeCount: number;
  totalMailCount: number;
}

export interface Feedback {
  id: number;
  subject: string;
  content: string;
  status: 'PENDING' | 'RESOLVED';
  createdAt: string;
}
