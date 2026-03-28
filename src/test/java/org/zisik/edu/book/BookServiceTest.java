package org.zisik.edu.book;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.Page;
import org.springframework.transaction.annotation.Transactional;
import org.zisik.edu.book.domain.Book;
import org.zisik.edu.book.repositroy.BookRepository;
import org.zisik.edu.book.request.ManualBookCreateRequest;
import org.zisik.edu.book.response.BookResponse;
import org.zisik.edu.book.service.BookService;
import org.zisik.edu.exception.BookNotFound;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class BookServiceTest {

    @Autowired
    private BookService bookService;

    @Autowired
    private BookRepository bookRepository;

    @BeforeEach
    void clean() {
        bookRepository.deleteAll();
    }

    @Test
    @DisplayName("직접 책 등록")
    void createManualBook() {
        // given
        ManualBookCreateRequest request = new ManualBookCreateRequest();
        request.setTitle("테스트 책");
        request.setAuthor("테스트 저자");
        request.setIsbn("9781234567890");
        request.setTotalPages(300);

        // when
        Book book = bookService.createManualBook(request);

        // then
        assertNotNull(book.getId());
        assertEquals("테스트 책", book.getTitle());
        assertEquals("테스트 저자", book.getAuthor());
        assertEquals("9781234567890", book.getIsbn());
        assertEquals(300, book.getTotalPages());
        assertTrue(book.getIsManualEntry());
    }

    @Test
    @DisplayName("ID로 책 조회")
    void getBook() {
        // given
        Book savedBook = bookRepository.save(Book.builder()
                .title("테스트 책")
                .author("저자")
                .isbn("1234567890")
                .isManualEntry(true)
                .build());

        // when
        Book book = bookService.getBook(savedBook.getId());

        // then
        assertEquals(savedBook.getId(), book.getId());
        assertEquals("테스트 책", book.getTitle());
    }

    @Test
    @DisplayName("ID로 책 조회 - 존재하지 않는 책")
    void getBookNotFound() {
        // when & then
        assertThrows(BookNotFound.class, () -> bookService.getBook(9999L));
    }

    @Test
    @DisplayName("ISBN으로 책 조회")
    void getBookByIsbn() {
        // given
        bookRepository.save(Book.builder()
                .title("테스트 책")
                .author("저자")
                .isbn("9781234567890")
                .isManualEntry(true)
                .build());

        // when
        Book book = bookService.getBookByIsbn("9781234567890");

        // then
        assertEquals("9781234567890", book.getIsbn());
        assertEquals("테스트 책", book.getTitle());
    }

    @Test
    @DisplayName("ISBN으로 책 조회 - 존재하지 않는 책")
    void getBookByIsbnNotFound() {
        // when & then
        assertThrows(BookNotFound.class, () -> bookService.getBookByIsbn("0000000000"));
    }

    @Test
    @DisplayName("책 검색 - 제목으로 검색")
    void searchBooksByTitle() {
        // given
        bookRepository.save(Book.builder().title("자바 기초").author("저자1").isManualEntry(true).build());
        bookRepository.save(Book.builder().title("자바 심화").author("저자2").isManualEntry(true).build());
        bookRepository.save(Book.builder().title("파이썬 입문").author("저자3").isManualEntry(true).build());

        // when
        Page<BookResponse> result = bookService.searchBooks("자바", 1, 10);

        // then
        assertEquals(2, result.getTotalElements());
    }

    @Test
    @DisplayName("책 검색 - 저자로 검색")
    void searchBooksByAuthor() {
        // given
        bookRepository.save(Book.builder().title("책1").author("홍길동").isManualEntry(true).build());
        bookRepository.save(Book.builder().title("책2").author("홍길동").isManualEntry(true).build());
        bookRepository.save(Book.builder().title("책3").author("김철수").isManualEntry(true).build());

        // when
        Page<BookResponse> result = bookService.searchBooks("홍길동", 1, 10);

        // then
        assertEquals(2, result.getTotalElements());
    }

    @Test
    @DisplayName("책 검색 - ISBN으로 검색")
    void searchBooksByIsbn() {
        // given
        bookRepository.save(Book.builder().title("책1").isbn("9781111111111").isManualEntry(true).build());
        bookRepository.save(Book.builder().title("책2").isbn("9782222222222").isManualEntry(true).build());

        // when
        Page<BookResponse> result = bookService.searchBooks("9781111", 1, 10);

        // then
        assertEquals(1, result.getTotalElements());
    }

    @Test
    @DisplayName("책 검색 - 대소문자 구분 없이 검색")
    void searchBooksCaseInsensitive() {
        // given
        bookRepository.save(Book.builder().title("Java Programming").author("Author").isManualEntry(true).build());

        // when
        Page<BookResponse> result1 = bookService.searchBooks("java", 1, 10);
        Page<BookResponse> result2 = bookService.searchBooks("JAVA", 1, 10);

        // then
        assertEquals(1, result1.getTotalElements());
        assertEquals(1, result2.getTotalElements());
    }
}
