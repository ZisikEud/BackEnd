'use client';

import { useState } from 'react';

import { bookApi } from '@/lib/api';

import { ApiGroup, Input, Section, TextArea } from './ApiGroup';

export function BookSection() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchPage, setSearchPage] = useState('1');
  const [searchSize, setSearchSize] = useState('10');

  const [isbn, setIsbn] = useState('');
  const [bookId, setBookId] = useState('');

  const [manualBook, setManualBook] = useState(
    JSON.stringify(
      {
        title: '테스트 책',
        author: '테스트 저자',
        isbn: '1234567890123',
        category: '소설',
        genre: '판타지',
        publisher: '테스트 출판사',
        totalPages: 300,
      },
      null,
      2,
    ),
  );

  return (
    <Section title="1. 책 API (로컬 DB)">
      <ApiGroup
        method="GET"
        endpoint="/api/books/search"
        description="로컬 DB 책 검색"
        onSubmit={() =>
          bookApi.search(searchQuery, Number(searchPage), Number(searchSize))
        }
      >
        <Input value={searchQuery} onChange={setSearchQuery} placeholder="검색어" />
        <Input value={searchPage} onChange={setSearchPage} placeholder="page" />
        <Input value={searchSize} onChange={setSearchSize} placeholder="size" />
      </ApiGroup>

      <ApiGroup
        method="GET"
        endpoint="/api/books/isbn/{isbn}"
        description="ISBN으로 책 조회"
        onSubmit={() => bookApi.getByIsbn(isbn)}
      >
        <Input value={isbn} onChange={setIsbn} placeholder="ISBN" />
      </ApiGroup>

      <ApiGroup
        method="GET"
        endpoint="/api/books/{id}"
        description="ID로 책 조회"
        onSubmit={() => bookApi.getById(Number(bookId))}
      >
        <Input value={bookId} onChange={setBookId} placeholder="Book ID" />
      </ApiGroup>

      <ApiGroup
        method="POST"
        endpoint="/api/books/manual"
        description="직접 책 등록"
        onSubmit={() => bookApi.createManual(JSON.parse(manualBook))}
      >
        <div className="w-full">
          <TextArea
            value={manualBook}
            onChange={setManualBook}
            placeholder="책 데이터 (JSON)"
          />
        </div>
      </ApiGroup>
    </Section>
  );
}
