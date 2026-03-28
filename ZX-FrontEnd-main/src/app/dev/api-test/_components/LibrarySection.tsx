'use client';

import { useState } from 'react';

import { libraryApi, LibraryStatus } from '@/lib/api';

import { ApiGroup, Input, Section, Select } from './ApiGroup';

const STATUS_OPTIONS = [
  { value: 'PLAN_TO_READ', label: 'PLAN_TO_READ' },
  { value: 'READING', label: 'READING' },
  { value: 'COMPLETE', label: 'COMPLETE' },
];

export function LibrarySection() {
  const [addBookId, setAddBookId] = useState('');
  const [addStatus, setAddStatus] = useState('PLAN_TO_READ');

  const [listStatus, setListStatus] = useState('');
  const [listPage, setListPage] = useState('1');
  const [listSize, setListSize] = useState('10');

  const [detailId, setDetailId] = useState('');

  const [updateId, setUpdateId] = useState('');
  const [updateStatus, setUpdateStatus] = useState('');
  const [updatePage, setUpdatePage] = useState('');
  const [updateRating, setUpdateRating] = useState('');

  const [deleteId, setDeleteId] = useState('');
  const [rereadId, setRereadId] = useState('');

  return (
    <Section title="2. 서재 API">
      <ApiGroup
        method="POST"
        endpoint="/api/library/books"
        description="서재에 책 추가"
        onSubmit={() =>
          libraryApi.addBook(Number(addBookId), addStatus as LibraryStatus)
        }
      >
        <Input value={addBookId} onChange={setAddBookId} placeholder="Book ID" />
        <Select
          value={addStatus}
          onChange={setAddStatus}
          options={STATUS_OPTIONS}
        />
      </ApiGroup>

      <ApiGroup
        method="GET"
        endpoint="/api/library/books"
        description="서재 목록 조회"
        onSubmit={() =>
          libraryApi.getBooks({
            status: listStatus as LibraryStatus || undefined,
            page: Number(listPage),
            size: Number(listSize),
          })
        }
      >
        <Select
          value={listStatus}
          onChange={setListStatus}
          options={STATUS_OPTIONS}
          placeholder="전체"
        />
        <Input value={listPage} onChange={setListPage} placeholder="page" />
        <Input value={listSize} onChange={setListSize} placeholder="size" />
      </ApiGroup>

      <ApiGroup
        method="GET"
        endpoint="/api/library/books/{id}"
        description="서재 책 상세 조회"
        onSubmit={() => libraryApi.getBook(Number(detailId))}
      >
        <Input value={detailId} onChange={setDetailId} placeholder="Library Book ID" />
      </ApiGroup>

      <ApiGroup
        method="PATCH"
        endpoint="/api/library/books/{id}"
        description="서재 책 수정"
        onSubmit={() =>
          libraryApi.updateBook(Number(updateId), {
            status: updateStatus as LibraryStatus || undefined,
            currentPage: updatePage ? Number(updatePage) : undefined,
            userRating: updateRating ? Number(updateRating) : undefined,
          })
        }
      >
        <Input value={updateId} onChange={setUpdateId} placeholder="Library Book ID" />
        <Select
          value={updateStatus}
          onChange={setUpdateStatus}
          options={STATUS_OPTIONS}
          placeholder="상태 선택"
        />
        <Input value={updatePage} onChange={setUpdatePage} placeholder="현재 페이지" />
        <Input value={updateRating} onChange={setUpdateRating} placeholder="별점 (1-5)" />
      </ApiGroup>

      <ApiGroup
        method="DELETE"
        endpoint="/api/library/books/{id}"
        description="서재에서 제거"
        onSubmit={() => libraryApi.deleteBook(Number(deleteId))}
      >
        <Input value={deleteId} onChange={setDeleteId} placeholder="Library Book ID" />
      </ApiGroup>

      <ApiGroup
        method="POST"
        endpoint="/api/library/books/{id}/reread"
        description="재독 시작"
        onSubmit={() => libraryApi.startReread(Number(rereadId))}
      >
        <Input value={rereadId} onChange={setRereadId} placeholder="Library Book ID" />
      </ApiGroup>
    </Section>
  );
}
