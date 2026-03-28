package org.zisik.edu.library;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.Page;
import org.springframework.transaction.annotation.Transactional;
import org.zisik.edu.book.domain.Book;
import org.zisik.edu.book.repositroy.BookRepository;
import org.zisik.edu.exception.AlreadyInLibrary;
import org.zisik.edu.exception.LibraryBookNotFound;
import org.zisik.edu.library.domain.ReadingStatus;
import org.zisik.edu.library.domain.UserLibrary;
import org.zisik.edu.library.repository.UserLibraryRepository;
import org.zisik.edu.library.request.AddBookToLibraryRequest;
import org.zisik.edu.library.request.UpdateLibraryBookRequest;
import org.zisik.edu.library.response.LibraryBookResponse;
import org.zisik.edu.library.service.LibraryService;
import org.zisik.edu.user.domain.LocalAccount;
import org.zisik.edu.user.domain.Role;
import org.zisik.edu.user.repository.AccountRepository;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class LibraryServiceTest {

    @Autowired
    private LibraryService libraryService;

    @Autowired
    private UserLibraryRepository userLibraryRepository;

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private AccountRepository accountRepository;

    private LocalAccount testUser;
    private Book testBook;

    @BeforeEach
    void setUp() {
        userLibraryRepository.deleteAll();
        bookRepository.deleteAll();

        testUser = LocalAccount.builder()
                .accountId("testuser")
                .password("password")
                .email("test@test.com")
                .username("테스트유저")
                .role(Role.USER)
                .build();
        accountRepository.save(testUser);

        testBook = Book.builder()
                .title("테스트 책")
                .author("테스트 저자")
                .isbn("9781234567890")
                .totalPages(300)
                .isManualEntry(true)
                .build();
        bookRepository.save(testBook);
    }

    @Test
    @DisplayName("서재에 책 추가")
    void addToLibrary() {
        // given
        AddBookToLibraryRequest request = new AddBookToLibraryRequest();
        request.setBookId(testBook.getId());
        request.setStatus(ReadingStatus.PLAN_TO_READ);

        // when
        LibraryBookResponse response = libraryService.addToLibrary(testUser.getId(), request);

        // then
        assertNotNull(response.getId());
        assertEquals(testBook.getId(), response.getBookId());
        assertEquals("테스트 책", response.getBookTitle());
        assertEquals(ReadingStatus.PLAN_TO_READ, response.getStatus());
        assertEquals(0, response.getCurrentPage());
    }

    @Test
    @DisplayName("서재에 책 추가 - 이미 존재하면 예외")
    void addToLibraryAlreadyExists() {
        // given
        userLibraryRepository.save(UserLibrary.builder()
                .accountId(testUser.getId())
                .bookId(testBook.getId())
                .status(ReadingStatus.READING)
                .build());

        AddBookToLibraryRequest request = new AddBookToLibraryRequest();
        request.setBookId(testBook.getId());

        // when & then
        assertThrows(AlreadyInLibrary.class, () ->
                libraryService.addToLibrary(testUser.getId(), request));
    }

    @Test
    @DisplayName("서재 목록 조회")
    void getLibraryBooks() {
        // given
        for (int i = 1; i <= 5; i++) {
            Book book = bookRepository.save(Book.builder()
                    .title("책 " + i)
                    .author("저자")
                    .isManualEntry(true)
                    .build());
            userLibraryRepository.save(UserLibrary.builder()
                    .accountId(testUser.getId())
                    .bookId(book.getId())
                    .status(ReadingStatus.READING)
                    .build());
        }

        // when
        Page<LibraryBookResponse> result = libraryService.getLibraryBooks(testUser.getId(), null, 1, 10);

        // then
        assertEquals(5, result.getTotalElements());
    }

    @Test
    @DisplayName("서재 목록 조회 - 상태 필터")
    void getLibraryBooksByStatus() {
        // given
        Book book1 = bookRepository.save(Book.builder().title("책1").isManualEntry(true).build());
        Book book2 = bookRepository.save(Book.builder().title("책2").isManualEntry(true).build());
        Book book3 = bookRepository.save(Book.builder().title("책3").isManualEntry(true).build());

        userLibraryRepository.save(UserLibrary.builder()
                .accountId(testUser.getId()).bookId(book1.getId()).status(ReadingStatus.READING).build());
        userLibraryRepository.save(UserLibrary.builder()
                .accountId(testUser.getId()).bookId(book2.getId()).status(ReadingStatus.COMPLETE).build());
        userLibraryRepository.save(UserLibrary.builder()
                .accountId(testUser.getId()).bookId(book3.getId()).status(ReadingStatus.COMPLETE).build());

        // when
        Page<LibraryBookResponse> result = libraryService.getLibraryBooks(
                testUser.getId(), ReadingStatus.COMPLETE, 1, 10);

        // then
        assertEquals(2, result.getTotalElements());
    }

    @Test
    @DisplayName("서재 책 상세 조회")
    void getLibraryBook() {
        // given
        UserLibrary userLibrary = userLibraryRepository.save(UserLibrary.builder()
                .accountId(testUser.getId())
                .bookId(testBook.getId())
                .status(ReadingStatus.READING)
                .build());

        // when
        LibraryBookResponse response = libraryService.getLibraryBook(testUser.getId(), userLibrary.getId());

        // then
        assertEquals(userLibrary.getId(), response.getId());
        assertEquals("테스트 책", response.getBookTitle());
        assertEquals(ReadingStatus.READING, response.getStatus());
    }

    @Test
    @DisplayName("서재 책 상세 조회 - 존재하지 않으면 예외")
    void getLibraryBookNotFound() {
        // when & then
        assertThrows(LibraryBookNotFound.class, () ->
                libraryService.getLibraryBook(testUser.getId(), 9999L));
    }

    @Test
    @DisplayName("서재 책 수정 - 상태 변경")
    void updateLibraryBookStatus() {
        // given
        UserLibrary userLibrary = userLibraryRepository.save(UserLibrary.builder()
                .accountId(testUser.getId())
                .bookId(testBook.getId())
                .status(ReadingStatus.PLAN_TO_READ)
                .build());

        UpdateLibraryBookRequest request = new UpdateLibraryBookRequest();
        request.setStatus(ReadingStatus.READING);

        // when
        LibraryBookResponse response = libraryService.updateLibraryBook(
                testUser.getId(), userLibrary.getId(), request);

        // then
        assertEquals(ReadingStatus.READING, response.getStatus());
        assertNotNull(response.getStartedAt());
    }

    @Test
    @DisplayName("서재 책 수정 - 완료 상태로 변경")
    void updateLibraryBookToComplete() {
        // given
        UserLibrary userLibrary = userLibraryRepository.save(UserLibrary.builder()
                .accountId(testUser.getId())
                .bookId(testBook.getId())
                .status(ReadingStatus.READING)
                .build());

        UpdateLibraryBookRequest request = new UpdateLibraryBookRequest();
        request.setStatus(ReadingStatus.COMPLETE);

        // when
        LibraryBookResponse response = libraryService.updateLibraryBook(
                testUser.getId(), userLibrary.getId(), request);

        // then
        assertEquals(ReadingStatus.COMPLETE, response.getStatus());
        assertNotNull(response.getCompletedAt());
    }

    @Test
    @DisplayName("서재 책 수정 - 페이지와 별점")
    void updateLibraryBookPageAndRating() {
        // given
        UserLibrary userLibrary = userLibraryRepository.save(UserLibrary.builder()
                .accountId(testUser.getId())
                .bookId(testBook.getId())
                .status(ReadingStatus.READING)
                .build());

        UpdateLibraryBookRequest request = new UpdateLibraryBookRequest();
        request.setCurrentPage(150);
        request.setUserRating(5);

        // when
        LibraryBookResponse response = libraryService.updateLibraryBook(
                testUser.getId(), userLibrary.getId(), request);

        // then
        assertEquals(150, response.getCurrentPage());
        assertEquals(5, response.getUserRating());
    }

    @Test
    @DisplayName("서재에서 책 제거")
    void removeFromLibrary() {
        // given
        UserLibrary userLibrary = userLibraryRepository.save(UserLibrary.builder()
                .accountId(testUser.getId())
                .bookId(testBook.getId())
                .status(ReadingStatus.READING)
                .build());

        // when
        libraryService.removeFromLibrary(testUser.getId(), userLibrary.getId());

        // then
        assertFalse(userLibraryRepository.existsById(userLibrary.getId()));
    }

    @Test
    @DisplayName("재독 시작")
    void startReread() {
        // given
        UserLibrary userLibrary = userLibraryRepository.save(UserLibrary.builder()
                .accountId(testUser.getId())
                .bookId(testBook.getId())
                .status(ReadingStatus.COMPLETE)
                .build());
        userLibrary.updateCurrentPage(300);
        userLibraryRepository.save(userLibrary);

        // when
        LibraryBookResponse response = libraryService.startReread(testUser.getId(), userLibrary.getId());

        // then
        assertEquals(ReadingStatus.READING, response.getStatus());
        assertEquals(0, response.getCurrentPage());
        assertEquals(1, response.getRereadCount());
    }
}
