import { flowApi, FlowMemo } from '@/lib/api';

// 현재 활성 세션의 메모 조회
export async function getMemos({ isbn13 }: { isbn13: string }) {
  try {
    // 활성 세션 조회
    const activeSession = await flowApi.getActiveSession();
    if (!activeSession || !activeSession.id) {
      return [];
    }

    // 해당 세션의 메모 조회
    const memos = await flowApi.getMemos(activeSession.id);
    return memos.map((memo: FlowMemo) => ({
      _id: memo.id.toString(),
      id: memo.id,
      isbn13: isbn13,
      userId: '',
      content: memo.content,
      pageNumber: memo.pageNumber,
      createdAt: memo.createdAt,
      updatedAt: memo.createdAt,
    }));
  } catch (error) {
    console.error('Failed to fetch memos:', error);
    return [];
  }
}

export async function postMemo({
  isbn13,
  content,
  pageNumber,
}: {
  isbn13: string;
  content: string;
  pageNumber?: number;
}) {
  try {
    // 활성 세션 조회
    const activeSession = await flowApi.getActiveSession();
    if (!activeSession || !activeSession.id) {
      throw new Error('활성 세션이 없습니다.');
    }

    // 메모 생성
    const memo = await flowApi.createMemo(activeSession.id, content, pageNumber);
    return {
      _id: memo.id.toString(),
      id: memo.id,
      isbn13: isbn13,
      content: memo.content,
      pageNumber: memo.pageNumber,
      createdAt: memo.createdAt,
    };
  } catch (error) {
    console.error('Failed to post memo:', error);
    throw error;
  }
}

// 메모 수정 - 백엔드 API에 없으므로 비활성화
export async function updateBookMemo({
  _id,
  content,
}: {
  _id: string;
  content: string;
}) {
  console.warn('Memo update not implemented in backend');
  throw new Error('Memo update not supported');
}

// 메모 삭제 - 백엔드 API에 없으므로 비활성화
export async function deleteBookMemo({ _id }: { _id: string }) {
  console.warn('Memo delete not implemented in backend');
  throw new Error('Memo delete not supported');
}
