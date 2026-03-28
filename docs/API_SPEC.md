# Zisik EDU Backend API 명세서

> Base URL: `http://localhost:8080`
> Content-Type: `application/json`
> 인증: Session Cookie (JSESSIONID) 기반

---

## 목차

1. [인증 (Auth)](#1-인증-auth)
2. [책 (Book)](#2-책-book)
3. [서재 (Library)](#3-서재-library)
4. [책 상세 / 태그 (Book Detail & Tags)](#4-책-상세--태그-book-detail--tags)
5. [독서 노트 (Book Note)](#5-독서-노트-book-note)
6. [플로우 세션 (Flow Session)](#6-플로우-세션-flow-session)
7. [북마크 (Bookmark)](#7-북마크-bookmark)
8. [홈 (Home)](#8-홈-home)
9. [통계 (Statistics)](#9-통계-statistics)
10. [우편함 (Mailbox)](#10-우편함-mailbox)
11. [프로필 (Profile)](#11-프로필-profile)

---

## 공통 열거형 (Enums)

| 열거형 | 값 | 설명 |
|--------|-----|------|
| `ReadingStatus` | `PLAN_TO_READ` | 읽을 예정 |
| | `READING` | 읽는 중 |
| | `COMPLETE` | 완독 |
| | `DROPPED` | 중단 |

---

## 1. 인증 (Auth)

### 1-1. 회원가입

```http
POST /auth/signup
Content-Type: application/json

{
  "username": "홍길동",
  "accountId": "gildong123",
  "password": "password123",
  "email": "gildong@example.com"
}
```

**Request Body**

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| username | String | ✅ | 이름 |
| accountId | String | ✅ | 아이디 |
| password | String | ✅ | 비밀번호 |
| email | String | ✅ | 이메일 |

**Response `200 OK`**

```json
{
  "message": "회원가입 성공"
}
```

---

### 1-2. 로그인

```http
POST /auth/login
Content-Type: application/json

{
  "accountId": "gildong123",
  "password": "password123"
}
```

**Request Body**

| 필드 | 타입 | 필수 | 제약 |
|------|------|------|------|
| accountId | String | ✅ | 4~20자 |
| password | String | ✅ | 6자 이상 |

**Response `200 OK`**

```json
{
  "message": "로그인 성공",
  "user": {
    "id": 1,
    "accountId": "gildong123",
    "username": "홍길동",
    "email": "gildong@example.com"
  }
}
```

**Response `401 Unauthorized`**

```json
{
  "message": "아이디 또는 비밀번호가 잘못되었습니다."
}
```

---

### 1-3. 현재 로그인 사용자 조회

```http
GET /auth/me
```

**Response `200 OK`**

```json
{
  "id": 1,
  "accountId": "gildong123",
  "username": "홍길동",
  "email": "gildong@example.com"
}
```

**Response `401 Unauthorized`**

```json
{
  "message": "로그인이 필요합니다."
}
```

---

### 1-4. 로그아웃

```http
POST /auth/logout
```

**Response `200 OK`**

```json
{
  "message": "로그아웃 성공"
}
```

---

## 2. 책 (Book)

### 2-1. 로컬 DB 책 검색

```http
GET /api/books/search?query=해리포터&page=1&size=10
```

**Query Parameters**

| 파라미터 | 타입 | 필수 | 기본값 | 설명 |
|----------|------|------|--------|------|
| query | String | ✅ | - | 검색어 (제목, 저자, ISBN) |
| page | int | ❌ | 1 | 페이지 번호 |
| size | int | ❌ | 10 | 페이지 크기 |

**Response `200 OK`**

```json
{
  "content": [
    {
      "id": 1,
      "isbn": "9788983920157",
      "title": "해리 포터와 마법사의 돌",
      "author": "J.K. 롤링",
      "category": "소설",
      "genre": "판타지",
      "imageUrl": "https://example.com/cover.jpg",
      "description": "...",
      "publisher": "문학수첩",
      "publishedDate": "1999-11-01T00:00:00",
      "totalPages": 366,
      "rating": 4.8,
      "aladinItemId": null,
      "isManualEntry": false,
      "createdAt": "2024-01-01T00:00:00"
    }
  ],
  "totalElements": 1,
  "totalPages": 1,
  "number": 0,
  "size": 10
}
```

---

### 2-2. ISBN으로 책 조회 (로컬 DB)

```http
GET /api/books/isbn/{isbn}
```

**Path Parameters**

| 파라미터 | 타입 | 설명 |
|----------|------|------|
| isbn | String | ISBN 코드 |

**Response `200 OK`**

```json
{
  "id": 1,
  "isbn": "9788983920157",
  "title": "해리 포터와 마법사의 돌",
  "author": "J.K. 롤링",
  "category": "소설",
  "genre": "판타지",
  "imageUrl": "https://example.com/cover.jpg",
  "description": "...",
  "publisher": "문학수첩",
  "publishedDate": "1999-11-01T00:00:00",
  "totalPages": 366,
  "rating": 4.8,
  "aladinItemId": null,
  "isManualEntry": false,
  "createdAt": "2024-01-01T00:00:00"
}
```

---

### 2-3. ID로 책 조회 (로컬 DB)

```http
GET /api/books/{id}
```

**Path Parameters**

| 파라미터 | 타입 | 설명 |
|----------|------|------|
| id | Long | 책 ID |

**Response `200 OK`** - 2-2와 동일한 `BookResponse`

---

### 2-4. 직접 책 등록

```http
POST /api/books/manual
Content-Type: application/json

{
  "title": "나만의 독서일기",
  "author": "홍길동",
  "isbn": "1234567890123",
  "category": "에세이",
  "genre": "자기계발",
  "imageUrl": "https://example.com/cover.jpg",
  "description": "책 설명",
  "publisher": "출판사",
  "totalPages": 250
}
```

**Request Body**

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| title | String | ✅ | 제목 |
| author | String | ❌ | 저자 |
| isbn | String | ❌ | ISBN |
| category | String | ❌ | 카테고리 |
| genre | String | ❌ | 장르 |
| imageUrl | String | ❌ | 표지 이미지 URL |
| description | String | ❌ | 책 설명 |
| publisher | String | ❌ | 출판사 |
| totalPages | Integer | ❌ | 총 페이지 수 |

**Response `201 Created`** - `BookResponse`

---

### 2-5. 알라딘 책 검색 (저장 안 함)

```http
GET /api/books/aladin/search?query=해리포터&page=1&size=10
```

**Query Parameters** - 2-1과 동일

**Response `200 OK`**

```json
{
  "totalResults": 100,
  "page": 1,
  "size": 10,
  "items": [
    {
      "itemId": "123456789",
      "title": "해리 포터와 마법사의 돌",
      "author": "J.K. 롤링",
      "publisher": "문학수첩",
      "pubDate": "1999-11-01",
      "isbn": "8983920157",
      "isbn13": "9788983920157",
      "cover": "https://cover.aladin.co.kr/...",
      "description": "...",
      "categoryName": "소설>판타지",
      "priceStandard": 13000,
      "customerReviewRank": 9.7,
      "itemPage": 366
    }
  ]
}
```

---

### 2-6. 알라딘 ISBN으로 책 조회 (저장 안 함)

```http
GET /api/books/aladin/isbn/{isbn}
```

**Response `200 OK`** - `BookSearchResponse` (2-5와 동일)

---

### 2-7. 알라딘 ISBN으로 책 가져와 저장

```http
POST /api/books/aladin/import/isbn/{isbn}
```

**Path Parameters**

| 파라미터 | 타입 | 설명 |
|----------|------|------|
| isbn | String | ISBN 코드 |

**Response `201 Created`** - `BookResponse`

---

### 2-8. 알라딘 ItemId로 책 가져와 저장

```http
POST /api/books/aladin/import/item/{itemId}
```

**Response `201 Created`** - `BookResponse`

---

### 2-9. 알라딘 검색 결과 일괄 저장

```http
POST /api/books/aladin/import/search?query=해리포터&page=1&size=10
```

**Response `201 Created`**

```json
[
  { ...BookResponse },
  { ...BookResponse }
]
```

---

## 3. 서재 (Library)

> 모든 엔드포인트는 인증 필요 (Session Cookie)

### 3-1. 서재에 책 추가

```http
POST /api/library/books
Content-Type: application/json

{
  "bookId": 1,
  "status": "PLAN_TO_READ"
}
```

**Request Body**

| 필드 | 타입 | 필수 | 기본값 | 설명 |
|------|------|------|--------|------|
| bookId | Long | ✅ | - | 책 ID |
| status | ReadingStatus | ❌ | `PLAN_TO_READ` | 읽기 상태 |

**Response `201 Created`**

```json
{
  "id": 10,
  "bookId": 1,
  "bookIsbn": "9788983920157",
  "bookTitle": "해리 포터와 마법사의 돌",
  "bookAuthor": "J.K. 롤링",
  "bookImageUrl": "https://example.com/cover.jpg",
  "bookCategory": "소설",
  "bookGenre": "판타지",
  "totalPages": 366,
  "status": "PLAN_TO_READ",
  "currentPage": 0,
  "userRating": null,
  "progressPercent": 0,
  "registeredAt": "2024-01-01T00:00:00",
  "startedAt": null,
  "completedAt": null,
  "rereadCount": 0,
  "userMemo": null,
  "isFavorite": false
}
```

---

### 3-2. 서재 책 목록 조회

```http
GET /api/library/books?status=READING&page=0&size=20&sort=registeredAt,desc
```

**Query Parameters**

| 파라미터 | 타입 | 필수 | 설명 |
|----------|------|------|------|
| status | ReadingStatus | ❌ | 읽기 상태 필터 |
| page | int | ❌ | 페이지 번호 (0부터 시작) |
| size | int | ❌ | 페이지 크기 |
| sort | String | ❌ | 정렬 (예: `registeredAt,desc`) |

**Response `200 OK`** - Page<UserLibraryResponse>

```json
{
  "content": [ ...UserLibraryResponse ],
  "totalElements": 50,
  "totalPages": 3,
  "number": 0,
  "size": 20
}
```

---

### 3-3. 서재 책 단건 조회

```http
GET /api/library/books/{id}
```

**Response `200 OK`** - `UserLibraryResponse`

---

### 3-4. 서재 책 정보 수정

```http
PATCH /api/library/books/{id}
Content-Type: application/json

{
  "status": "READING",
  "currentPage": 100,
  "userRating": 4,
  "userMemo": "재미있다",
  "isFavorite": true
}
```

**Request Body**

| 필드 | 타입 | 필수 | 제약 | 설명 |
|------|------|------|------|------|
| status | ReadingStatus | ❌ | - | 읽기 상태 |
| currentPage | Integer | ❌ | >= 0 | 현재 페이지 |
| userRating | Integer | ❌ | 1~5 | 내 평점 |
| userMemo | String | ❌ | - | 메모 |
| isFavorite | Boolean | ❌ | - | 즐겨찾기 여부 |

**Response `200 OK`** - `UserLibraryResponse`

---

### 3-5. 서재에서 책 삭제

```http
DELETE /api/library/books/{id}
```

**Response `204 No Content`**

---

### 3-6. 재독 시작

```http
POST /api/library/books/{id}/reread
```

**Response `200 OK`** - `UserLibraryResponse`

---

### 3-7. 서재 검색

```http
GET /api/library/search?query=해리포터&status=READING&category=소설&isFavorite=true&sortBy=registeredAt&sortDirection=desc
```

**Query Parameters**

| 파라미터 | 타입 | 필수 | 설명 |
|----------|------|------|------|
| query | String | ❌ | 검색어 (제목, 저자) |
| status | ReadingStatus | ❌ | 읽기 상태 필터 |
| category | String | ❌ | 카테고리 필터 |
| isFavorite | Boolean | ❌ | 즐겨찾기 필터 |
| sortBy | String | ❌ | 정렬 기준 (`registeredAt`, `title`, `author`, `progress`) |
| sortDirection | String | ❌ | 정렬 방향 (`asc`, `desc`) |

**Response `200 OK`**

```json
[ ...UserLibraryResponse ]
```

---

### 3-8. 서재 통계 조회

```http
GET /api/library/stats
```

**Response `200 OK`**

```json
{
  "totalBooks": 50,
  "planToReadCount": 20,
  "readingCount": 5,
  "completeCount": 22,
  "droppedCount": 3,
  "favoriteCount": 10
}
```

---

### 3-9. 즐겨찾기 토글

```http
POST /api/library/books/{id}/favorite
```

**Response `200 OK`** - `UserLibraryResponse`

---

### 3-10. 서재 카테고리 목록 조회

```http
GET /api/library/categories
```

**Response `200 OK`**

```json
["소설", "에세이", "자기계발", "역사"]
```

---

## 4. 책 상세 / 태그 (Book Detail & Tags)

> 모든 엔드포인트는 인증 필요

### 4-1. 책 상세 정보 조회

```http
GET /api/library/books/{id}/detail
```

**Path Parameters**

| 파라미터 | 타입 | 설명 |
|----------|------|------|
| id | Long | UserLibrary ID |

**Response `200 OK`**

```json
{
  "bookId": 1,
  "isbn": "9788983920157",
  "title": "해리 포터와 마법사의 돌",
  "author": "J.K. 롤링",
  "category": "소설",
  "genre": "판타지",
  "imageUrl": "https://example.com/cover.jpg",
  "description": "...",
  "publisher": "문학수첩",
  "publishedDate": "1999-11-01T00:00:00",
  "totalPages": 366,
  "rating": 4.8,
  "userLibraryId": 10,
  "status": "READING",
  "currentPage": 150,
  "userRating": 5,
  "progressPercent": 41,
  "userMemo": "재미있다",
  "isFavorite": true,
  "registeredAt": "2024-01-01T00:00:00",
  "startedAt": "2024-01-05T00:00:00",
  "completedAt": null,
  "rereadCount": 0,
  "tags": [
    {
      "id": 1,
      "userLibraryId": 10,
      "tagName": "판타지",
      "tagColor": "#FF6B6B",
      "createdAt": "2024-01-06T00:00:00"
    }
  ],
  "totalReadingTime": 7200,
  "formattedReadingTime": "2시간 0분",
  "sessionCount": 3
}
```

---

### 4-2. 태그 목록 조회

```http
GET /api/library/books/{id}/tags
```

**Response `200 OK`**

```json
[
  {
    "id": 1,
    "userLibraryId": 10,
    "tagName": "판타지",
    "tagColor": "#FF6B6B",
    "createdAt": "2024-01-06T00:00:00"
  }
]
```

---

### 4-3. 태그 추가

```http
POST /api/library/books/{id}/tags
Content-Type: application/json

{
  "tagName": "판타지",
  "tagColor": "#FF6B6B"
}
```

**Request Body**

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| tagName | String | ✅ | 태그 이름 |
| tagColor | String | ❌ | 태그 색상 (HEX) |

**Response `201 Created`** - `BookTagResponse`

---

### 4-4. 태그 삭제

```http
DELETE /api/library/books/{id}/tags/{tagId}
```

**Response `204 No Content`**

---

### 4-5. 전체 태그 목록 조회 (사용자)

```http
GET /api/library/books/tags/all
```

**Response `200 OK`**

```json
["판타지", "추천", "재독"]
```

---

## 5. 독서 노트 (Book Note)

> 모든 엔드포인트는 인증 필요

### 5-1. 독서 노트 조회

```http
GET /api/library/books/{id}/note
```

**Path Parameters**

| 파라미터 | 타입 | 설명 |
|----------|------|------|
| id | Long | UserLibrary ID |

**Response `200 OK`**

```json
{
  "id": 1,
  "userLibraryId": 10,
  "noteType": "FREE",
  "content": "이 책은 정말 재미있다...",
  "createdAt": "2024-01-06T00:00:00",
  "updatedAt": "2024-01-10T00:00:00",
  "flowMemos": [
    {
      "id": 1,
      "flowSessionId": 5,
      "content": "흥미로운 장면",
      "pageNumber": 120,
      "createdAt": "2024-01-07T14:00:00"
    }
  ]
}
```

---

### 5-2. 독서 노트 작성

```http
POST /api/library/books/{id}/note
Content-Type: application/json

{
  "noteType": "FREE",
  "content": "이 책은 정말 재미있다..."
}
```

**Request Body**

| 필드 | 타입 | 필수 | 기본값 | 설명 |
|------|------|------|--------|------|
| noteType | String | ❌ | `FREE` | 노트 타입 |
| content | String | ❌ | - | 내용 |

**Response `201 Created`** - `BookNoteResponse`

---

### 5-3. 독서 노트 수정

```http
PATCH /api/library/books/{id}/note
Content-Type: application/json

{
  "noteType": "FREE",
  "content": "수정된 내용..."
}
```

**Response `200 OK`** - `BookNoteResponse`

---

### 5-4. 독서 노트 상세 조회

```http
GET /api/library/books/{id}/note/detail
```

**Response `200 OK`**

```json
{
  "bookTitle": "해리 포터와 마법사의 돌",
  "bookAuthor": "J.K. 롤링",
  "bookImageUrl": "https://example.com/cover.jpg",
  "currentPage": 150,
  "totalPages": 366,
  "progressPercent": 41,
  "noteId": 1,
  "userLibraryId": 10,
  "noteType": "FREE",
  "content": "이 책은 정말 재미있다...",
  "createdAt": "2024-01-06T00:00:00",
  "updatedAt": "2024-01-10T00:00:00",
  "flowMemos": [ ...FlowMemoResponse ],
  "flowMemoCount": 3
}
```

---

### 5-5. 독서 노트 작성/수정 (상세 응답)

```http
POST /api/library/books/{id}/note/detail
Content-Type: application/json

{
  "noteType": "FREE",
  "content": "내용..."
}
```

**Response `201 Created`** - `BookNoteDetailResponse`

---

## 6. 플로우 세션 (Flow Session)

> 모든 엔드포인트는 인증 필요

### 6-1. 플로우 세션 시작

```http
POST /api/flow/sessions/start
Content-Type: application/json

{
  "userLibraryId": 10,
  "startPage": 150,
  "videoUrl": "https://youtube.com/watch?v=example"
}
```

**Request Body**

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| userLibraryId | Long | ✅ | 서재 책 ID |
| startPage | Integer | ❌ | 시작 페이지 |
| videoUrl | String | ❌ | 유튜브 영상 URL |

**Response `201 Created`**

```json
{
  "id": 5,
  "userLibraryId": 10,
  "startTime": "2024-01-10T14:00:00",
  "endTime": null,
  "duration": null,
  "startPage": 150,
  "endPage": null,
  "pagesRead": 0,
  "videoUrl": "https://youtube.com/watch?v=example",
  "sessionDate": "2024-01-10",
  "isActive": true
}
```

---

### 6-2. 플로우 세션 종료

```http
POST /api/flow/sessions/{id}/end
Content-Type: application/json

{
  "endPage": 200
}
```

**Path Parameters**

| 파라미터 | 타입 | 설명 |
|----------|------|------|
| id | Long | 세션 ID |

**Request Body**

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| endPage | Integer | ❌ | 종료 페이지 |

**Response `200 OK`**

```json
{
  "id": 5,
  "userLibraryId": 10,
  "startTime": "2024-01-10T14:00:00",
  "endTime": "2024-01-10T16:00:00",
  "duration": 7200,
  "startPage": 150,
  "endPage": 200,
  "pagesRead": 50,
  "videoUrl": "https://youtube.com/watch?v=example",
  "sessionDate": "2024-01-10",
  "isActive": false
}
```

---

### 6-3. 플로우 메모 작성

```http
POST /api/flow/sessions/{id}/memos
Content-Type: application/json

{
  "content": "인상적인 구절 발견",
  "pageNumber": 175
}
```

**Request Body**

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| content | String | ✅ | 메모 내용 |
| pageNumber | Integer | ❌ | 페이지 번호 |

**Response `201 Created`**

```json
{
  "id": 1,
  "flowSessionId": 5,
  "content": "인상적인 구절 발견",
  "pageNumber": 175,
  "createdAt": "2024-01-10T15:00:00"
}
```

---

### 6-4. 플로우 메모 목록 조회

```http
GET /api/flow/sessions/{id}/memos
```

**Response `200 OK`**

```json
[
  {
    "id": 1,
    "flowSessionId": 5,
    "content": "인상적인 구절 발견",
    "pageNumber": 175,
    "createdAt": "2024-01-10T15:00:00"
  }
]
```

---

### 6-5. 활성 세션 조회

```http
GET /api/flow/sessions/active
```

**Response `200 OK`** - `FlowSessionResponse` (현재 진행 중인 세션)

---

### 6-6. 세션 단건 조회

```http
GET /api/flow/sessions/{id}
```

**Response `200 OK`** - `FlowSessionResponse`

---

### 6-7. 세션 결과 조회

```http
GET /api/flow/sessions/{id}/result
```

**Response `200 OK`**

```json
{
  "sessionId": 5,
  "bookTitle": "해리 포터와 마법사의 돌",
  "bookImageUrl": "https://example.com/cover.jpg",
  "startTime": "2024-01-10T14:00:00",
  "endTime": "2024-01-10T16:00:00",
  "duration": "2시간 0분",
  "startPage": 150,
  "endPage": 200,
  "pagesRead": 50,
  "progressPercent": 55,
  "memos": [ ...FlowMemoResponse ],
  "memoCount": 3
}
```

---

## 7. 북마크 (Bookmark)

> 모든 엔드포인트는 인증 필요

### 7-1. 북마크 추가

```http
POST /api/flow/bookmarks
Content-Type: application/json

{
  "userLibraryId": 10,
  "pageNumber": 175,
  "note": "중요한 장면"
}
```

**Request Body**

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| userLibraryId | Long | ✅ | 서재 책 ID |
| pageNumber | Integer | ✅ | 북마크 페이지 |
| note | String | ❌ | 메모 |

**Response `201 Created`**

```json
{
  "id": 1,
  "userLibraryId": 10,
  "pageNumber": 175,
  "note": "중요한 장면",
  "createdAt": "2024-01-10T15:00:00"
}
```

---

### 7-2. 북마크 목록 조회

```http
GET /api/flow/bookmarks?userLibraryId=10
```

**Query Parameters**

| 파라미터 | 타입 | 필수 | 설명 |
|----------|------|------|------|
| userLibraryId | Long | ✅ | 서재 책 ID |

**Response `200 OK`**

```json
[
  {
    "id": 1,
    "userLibraryId": 10,
    "pageNumber": 175,
    "note": "중요한 장면",
    "createdAt": "2024-01-10T15:00:00"
  }
]
```

---

### 7-3. 북마크 삭제

```http
DELETE /api/flow/bookmarks/{id}
```

**Response `204 No Content`**

---

## 8. 홈 (Home)

> 모든 엔드포인트는 인증 필요

### 8-1. 프로필 카드 조회

```http
GET /api/home/profile-card
```

**Response `200 OK`**

```json
{
  "nickname": "책읽는 홍길동",
  "profileImageUrl": "https://example.com/profile.jpg",
  "completedBooks": 22,
  "totalFocusTime": 72000,
  "currentStreak": 5
}
```

---

### 8-2. 문학 카드 조회

```http
GET /api/home/literary-card
```

**Response `200 OK`**

```json
{
  "id": 1,
  "type": "QUOTE",
  "content": "책은 인류가 발견한 가장 조용하고 변치 않는 친구다.",
  "author": "찰스 윌리엄 엘리엇",
  "source": "명언집",
  "displayDate": "2024-01-10"
}
```

---

### 8-3. 독서 현황 카드 조회

```http
GET /api/home/reading-card
```

**Response `200 OK`**

```json
{
  "currentlyReading": [ ...UserLibraryResponse ],
  "totalCount": 5
}
```

---

### 8-4. 퀵 액션 조회

```http
GET /api/home/quick-action
```

**Response `200 OK`**

```json
{
  "currentlyReadingBookId": 1,
  "currentlyReadingLibraryId": 10,
  "currentlyReadingTitle": "해리 포터와 마법사의 돌",
  "hasActiveSession": false,
  "activeSessionId": null
}
```

---

## 9. 통계 (Statistics)

> 모든 엔드포인트는 인증 필요

### 9-1. 통계 요약 조회

```http
GET /api/statistics/summary
```

**Response `200 OK`**

```json
{
  "completedBooks": 22,
  "totalFocusSeconds": 720000,
  "totalFocusTimeFormatted": "200시간 0분",
  "currentStreak": 5,
  "maxStreak": 15
}
```

---

### 9-2. 월별 통계 조회

```http
GET /api/statistics/monthly?year=2024
```

**Query Parameters**

| 파라미터 | 타입 | 필수 | 설명 |
|----------|------|------|------|
| year | Integer | ❌ | 연도 (기본값: 현재 연도) |

**Response `200 OK`**

```json
{
  "year": 2024,
  "months": [
    { "month": 1, "booksCompleted": 3, "pagesRead": 0, "readingTime": 0 },
    { "month": 2, "booksCompleted": 2, "pagesRead": 0, "readingTime": 0 },
    ...
  ],
  "totalBooksYear": 22
}
```

---

### 9-3. 캘린더 데이터 조회

```http
GET /api/statistics/calendar?year=2024&month=1
```

**Query Parameters**

| 파라미터 | 타입 | 필수 | 설명 |
|----------|------|------|------|
| year | Integer | ❌ | 연도 (기본값: 현재) |
| month | Integer | ❌ | 월 (기본값: 현재) |

**Response `200 OK`**

```json
{
  "year": 2024,
  "month": 1,
  "readingDates": ["2024-01-05", "2024-01-06", "2024-01-10"],
  "totalReadingDays": 3
}
```

---

## 10. 우편함 (Mailbox)

> 공지사항 조회를 제외한 모든 엔드포인트는 인증 필요

### 10-1. 공지사항 목록 조회

```http
GET /api/mailbox/notices?page=0&size=20
```

**Response `200 OK`** - Page<MailResponse>

```json
{
  "content": [
    {
      "id": 1,
      "type": "NOTICE",
      "title": "서비스 점검 안내",
      "content": "...",
      "isRead": false,
      "createdAt": "2024-01-10T09:00:00"
    }
  ],
  "totalElements": 5,
  "totalPages": 1,
  "number": 0,
  "size": 20
}
```

---

### 10-2. 개인 메일 목록 조회

```http
GET /api/mailbox/mail?page=0&size=20
```

**Response `200 OK`** - Page<MailResponse>

---

### 10-3. 메일 읽음 처리

```http
PATCH /api/mailbox/{id}/read
```

**Response `204 No Content`**

---

### 10-4. 피드백 전송

```http
POST /api/mailbox/feedback
Content-Type: application/json

{
  "subject": "기능 개선 요청",
  "content": "다크 모드를 추가해주세요."
}
```

**Request Body**

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| subject | String | ✅ | 제목 |
| content | String | ✅ | 내용 |

**Response `201 Created`**

```json
{
  "id": 1,
  "subject": "기능 개선 요청",
  "content": "다크 모드를 추가해주세요.",
  "status": "RECEIVED",
  "createdAt": "2024-01-10T15:00:00"
}
```

---

### 10-5. 우편함 요약 조회

```http
GET /api/mailbox/summary
```

**Response `200 OK`**

```json
{
  "unreadNoticeCount": 2,
  "unreadMailCount": 1,
  "totalUnreadCount": 3,
  "totalNoticeCount": 10,
  "totalMailCount": 5
}
```

---

### 10-6. 메일 단건 조회

```http
GET /api/mailbox/{id}
```

**Response `200 OK`** - `MailResponse`

---

### 10-7. 메일 삭제

```http
DELETE /api/mailbox/{id}
```

**Response `204 No Content`**

---

### 10-8. 안 읽은 메일 수 조회

```http
GET /api/mailbox/unread-count
```

**Response `200 OK`**

```
3
```

---

## 11. 프로필 (Profile)

> 모든 엔드포인트는 인증 필요

### 11-1. 프로필 조회

```http
GET /api/profile
```

**Response `200 OK`**

```json
{
  "id": 1,
  "email": "gildong@example.com",
  "username": "홍길동",
  "nickname": "책읽는 홍길동",
  "profileImageUrl": "https://example.com/profile.jpg",
  "bio": "독서를 좋아합니다.",
  "streakDays": 5,
  "maxStreakDays": 15,
  "lastReadingDate": "2024-01-10",
  "updatedAt": "2024-01-10T00:00:00"
}
```

**Response `401 Unauthorized`**

```json
{
  "message": "로그인이 필요합니다."
}
```

---

### 11-2. 프로필 수정

```http
PATCH /api/profile
Content-Type: application/json

{
  "nickname": "새 닉네임",
  "bio": "새 소개글",
  "profileImageUrl": "https://example.com/new-profile.jpg"
}
```

**Request Body**

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| nickname | String | ❌ | 닉네임 |
| bio | String | ❌ | 자기소개 |
| profileImageUrl | String | ❌ | 프로필 이미지 URL |

**Response `200 OK`** - `ProfileResponse`

---

## 공통 에러 응답

| HTTP Status | 설명 |
|-------------|------|
| 400 Bad Request | 유효성 검사 실패 |
| 401 Unauthorized | 인증되지 않은 요청 |
| 403 Forbidden | 권한 없음 |
| 404 Not Found | 리소스 없음 |
| 500 Internal Server Error | 서버 오류 |