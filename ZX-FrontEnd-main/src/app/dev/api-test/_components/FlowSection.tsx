'use client';

import { useState } from 'react';

import { flowApi } from '@/lib/api';

import { ApiGroup, Input, Section } from './ApiGroup';

export function FlowSection() {
  const [startLibraryId, setStartLibraryId] = useState('');
  const [startPage, setStartPage] = useState('');
  const [videoUrl, setVideoUrl] = useState('');

  const [endSessionId, setEndSessionId] = useState('');
  const [endPage, setEndPage] = useState('');

  const [memoSessionId, setMemoSessionId] = useState('');
  const [memoContent, setMemoContent] = useState('');
  const [memoPage, setMemoPage] = useState('');

  const [getMemosSessionId, setGetMemosSessionId] = useState('');
  const [getSessionId, setGetSessionId] = useState('');

  return (
    <Section title="3. 집중 모드 API">
      <ApiGroup
        method="POST"
        endpoint="/api/flow/sessions/start"
        description="세션 시작"
        onSubmit={() =>
          flowApi.startSession({
            userLibraryId: Number(startLibraryId),
            startPage: startPage ? Number(startPage) : undefined,
            videoUrl: videoUrl || undefined,
          })
        }
      >
        <Input
          value={startLibraryId}
          onChange={setStartLibraryId}
          placeholder="Library Book ID"
        />
        <Input value={startPage} onChange={setStartPage} placeholder="시작 페이지" />
        <Input value={videoUrl} onChange={setVideoUrl} placeholder="영상 URL (선택)" />
      </ApiGroup>

      <ApiGroup
        method="GET"
        endpoint="/api/flow/sessions/active"
        description="활성 세션 조회"
        onSubmit={() => flowApi.getActiveSession()}
      >
        <span className="text-sm text-gray-500">파라미터 없음</span>
      </ApiGroup>

      <ApiGroup
        method="POST"
        endpoint="/api/flow/sessions/{id}/end"
        description="세션 종료"
        onSubmit={() =>
          flowApi.endSession(
            Number(endSessionId),
            endPage ? Number(endPage) : undefined,
          )
        }
      >
        <Input
          value={endSessionId}
          onChange={setEndSessionId}
          placeholder="Session ID"
        />
        <Input value={endPage} onChange={setEndPage} placeholder="종료 페이지" />
      </ApiGroup>

      <ApiGroup
        method="POST"
        endpoint="/api/flow/sessions/{id}/memos"
        description="메모 작성"
        onSubmit={() =>
          flowApi.createMemo(
            Number(memoSessionId),
            memoContent,
            memoPage ? Number(memoPage) : undefined,
          )
        }
      >
        <Input
          value={memoSessionId}
          onChange={setMemoSessionId}
          placeholder="Session ID"
        />
        <Input value={memoContent} onChange={setMemoContent} placeholder="메모 내용" />
        <Input value={memoPage} onChange={setMemoPage} placeholder="페이지" />
      </ApiGroup>

      <ApiGroup
        method="GET"
        endpoint="/api/flow/sessions/{id}/memos"
        description="메모 목록 조회"
        onSubmit={() => flowApi.getMemos(Number(getMemosSessionId))}
      >
        <Input
          value={getMemosSessionId}
          onChange={setGetMemosSessionId}
          placeholder="Session ID"
        />
      </ApiGroup>

      <ApiGroup
        method="GET"
        endpoint="/api/flow/sessions/{id}"
        description="세션 상세 조회"
        onSubmit={() => flowApi.getSession(Number(getSessionId))}
      >
        <Input
          value={getSessionId}
          onChange={setGetSessionId}
          placeholder="Session ID"
        />
      </ApiGroup>
    </Section>
  );
}
