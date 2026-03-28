import { flowApi, FlowSession, FlowMemo, libraryApi, Bookmark, FlowSessionResult } from '@/lib/api';

export type FlowType = {
  _id: string;
  id: number;
  userId?: string;
  isbn13: string;
  elapsedTime: number;
  userLibraryId: number;
  startPage?: number;
  videoUrl?: string;
  lastAccessedAt: Date;
  createdAt: Date;
  updatedAt: Date;
};

export type MemoType = {
  id: number;
  content: string;
  pageNumber?: number;
  createdAt: string;
};

// FlowSession을 FlowType으로 변환
function transformFlowSession(session: FlowSession, isbn13: string): FlowType {
  return {
    _id: session.id.toString(),
    id: session.id,
    isbn13: isbn13,
    userLibraryId: session.userLibraryId,
    startPage: session.startPage,
    videoUrl: session.videoUrl,
    elapsedTime: session.duration || 0,
    lastAccessedAt: new Date(session.startTime),
    createdAt: new Date(session.startTime),
    updatedAt: new Date(session.endTime || session.startTime),
  };
}

export async function getOrCreateFlow({
  isbn13,
}: {
  isbn13: string;
}): Promise<FlowType> {
  try {
    // 먼저 활성 세션이 있는지 확인
    try {
      const activeSession = await flowApi.getActiveSession();
      if (activeSession && activeSession.id) {
        return transformFlowSession(activeSession, isbn13);
      }
    } catch {
      // 활성 세션이 없음 - 새로 생성 필요
    }

    // 라이브러리에서 책 정보 찾기 (isbn으로)
    const libraryBooks = await libraryApi.getBooks();
    const libraryBook = libraryBooks.content.find(
      (book) => book.bookIsbn === isbn13
    );

    if (!libraryBook) {
      throw new Error('서재에 등록된 책이 아닙니다.');
    }

    // 새 세션 시작
    const newSession = await flowApi.startSession({
      userLibraryId: libraryBook.id,
      startPage: libraryBook.currentPage || 1,
    });

    return transformFlowSession(newSession, isbn13);
  } catch (error) {
    console.error('Failed to get or create flow:', error);
    throw error;
  }
}

export async function updateFlow({
  _id,
  elapsedTime,
  endPage,
}: {
  _id: string;
  elapsedTime: number;
  endPage?: number;
}) {
  try {
    const sessionId = parseInt(_id);
    const result = await flowApi.endSession(sessionId, endPage);
    return result;
  } catch (error) {
    console.error('Failed to update flow:', error);
    throw error;
  }
}

export async function getFlowMemos(sessionId: number): Promise<MemoType[]> {
  try {
    const memos = await flowApi.getMemos(sessionId);
    return memos.map((memo) => ({
      id: memo.id,
      content: memo.content,
      pageNumber: memo.pageNumber,
      createdAt: memo.createdAt,
    }));
  } catch (error) {
    console.error('Failed to fetch memos:', error);
    return [];
  }
}

export async function createFlowMemo(
  sessionId: number,
  content: string,
  pageNumber?: number
): Promise<MemoType | null> {
  try {
    const memo = await flowApi.createMemo(sessionId, content, pageNumber);
    return {
      id: memo.id,
      content: memo.content,
      pageNumber: memo.pageNumber,
      createdAt: memo.createdAt,
    };
  } catch (error) {
    console.error('Failed to create memo:', error);
    return null;
  }
}

// ============ Bookmark Functions ============

export type BookmarkType = {
  id: number;
  userLibraryId: number;
  pageNumber: number;
  note?: string;
  createdAt: string;
};

export async function getBookmarks(userLibraryId: number): Promise<BookmarkType[]> {
  try {
    const bookmarks = await flowApi.getBookmarks(userLibraryId);
    return bookmarks.map((bookmark) => ({
      id: bookmark.id,
      userLibraryId: bookmark.userLibraryId,
      pageNumber: bookmark.pageNumber,
      note: bookmark.note,
      createdAt: bookmark.createdAt,
    }));
  } catch (error) {
    console.error('Failed to fetch bookmarks:', error);
    return [];
  }
}

export async function createBookmark(
  userLibraryId: number,
  pageNumber: number,
  note?: string
): Promise<BookmarkType | null> {
  try {
    const bookmark = await flowApi.createBookmark(userLibraryId, pageNumber, note);
    return {
      id: bookmark.id,
      userLibraryId: bookmark.userLibraryId,
      pageNumber: bookmark.pageNumber,
      note: bookmark.note,
      createdAt: bookmark.createdAt,
    };
  } catch (error) {
    console.error('Failed to create bookmark:', error);
    return null;
  }
}

export async function deleteBookmark(bookmarkId: number): Promise<boolean> {
  try {
    await flowApi.deleteBookmark(bookmarkId);
    return true;
  } catch (error) {
    console.error('Failed to delete bookmark:', error);
    return false;
  }
}

// ============ Session Result Functions ============

export async function getSessionResult(sessionId: number): Promise<FlowSessionResult | null> {
  try {
    const result = await flowApi.getSessionResult(sessionId);
    return result;
  } catch (error) {
    console.error('Failed to get session result:', error);
    return null;
  }
}
