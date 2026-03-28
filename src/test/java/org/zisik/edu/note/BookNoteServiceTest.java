package org.zisik.edu.note;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;
import org.zisik.edu.book.domain.Book;
import org.zisik.edu.book.repositroy.BookRepository;
import org.zisik.edu.exception.BookNoteNotFound;
import org.zisik.edu.exception.LibraryBookNotFound;
import org.zisik.edu.flow.domain.FlowMemo;
import org.zisik.edu.flow.domain.FlowSession;
import org.zisik.edu.flow.repository.FlowMemoRepository;
import org.zisik.edu.flow.repository.FlowSessionRepository;
import org.zisik.edu.library.domain.ReadingStatus;
import org.zisik.edu.library.domain.UserLibrary;
import org.zisik.edu.library.repository.UserLibraryRepository;
import org.zisik.edu.note.domain.BookNote;
import org.zisik.edu.note.domain.NoteType;
import org.zisik.edu.note.repository.BookNoteRepository;
import org.zisik.edu.note.request.CreateBookNoteRequest;
import org.zisik.edu.note.request.UpdateBookNoteRequest;
import org.zisik.edu.note.response.BookNoteResponse;
import org.zisik.edu.note.service.BookNoteService;
import org.zisik.edu.user.domain.LocalAccount;
import org.zisik.edu.user.domain.Role;
import org.zisik.edu.user.repository.AccountRepository;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class BookNoteServiceTest {

    @Autowired
    private BookNoteService bookNoteService;

    @Autowired
    private BookNoteRepository bookNoteRepository;

    @Autowired
    private UserLibraryRepository userLibraryRepository;

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private FlowSessionRepository flowSessionRepository;

    @Autowired
    private FlowMemoRepository flowMemoRepository;

    private LocalAccount testUser;
    private UserLibrary testUserLibrary;

    @BeforeEach
    void setUp() {
        flowMemoRepository.deleteAll();
        flowSessionRepository.deleteAll();
        bookNoteRepository.deleteAll();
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

        Book testBook = bookRepository.save(Book.builder()
                .title("테스트 책")
                .author("테스트 저자")
                .totalPages(300)
                .isManualEntry(true)
                .build());

        testUserLibrary = userLibraryRepository.save(UserLibrary.builder()
                .accountId(testUser.getId())
                .bookId(testBook.getId())
                .status(ReadingStatus.READING)
                .build());
    }

    @Test
    @DisplayName("독서 노트 생성")
    void createBookNote() {
        // given
        CreateBookNoteRequest request = new CreateBookNoteRequest();
        request.setContent("테스트 노트 내용");
        request.setNoteType(NoteType.FREE);

        // when
        BookNoteResponse response = bookNoteService.createBookNote(
                testUser.getId(), testUserLibrary.getId(), request);

        // then
        assertNotNull(response.getId());
        assertEquals("테스트 노트 내용", response.getContent());
        assertEquals(NoteType.FREE, response.getNoteType());
    }

    @Test
    @DisplayName("독서 노트 생성 - 서재에 없는 책이면 예외")
    void createBookNoteLibraryBookNotFound() {
        // given
        CreateBookNoteRequest request = new CreateBookNoteRequest();
        request.setContent("테스트 노트 내용");

        // when & then
        assertThrows(LibraryBookNotFound.class, () ->
                bookNoteService.createBookNote(testUser.getId(), 9999L, request));
    }

    @Test
    @DisplayName("독서 노트 생성 - 이미 존재하면 업데이트")
    void createBookNoteAlreadyExists() {
        // given
        bookNoteRepository.save(BookNote.builder()
                .userLibraryId(testUserLibrary.getId())
                .noteType(NoteType.FREE)
                .content("기존 내용")
                .build());

        CreateBookNoteRequest request = new CreateBookNoteRequest();
        request.setContent("새로운 내용");
        request.setNoteType(NoteType.TEMPLATE);

        // when
        BookNoteResponse response = bookNoteService.createBookNote(
                testUser.getId(), testUserLibrary.getId(), request);

        // then
        assertEquals("새로운 내용", response.getContent());
        assertEquals(NoteType.TEMPLATE, response.getNoteType());
    }

    @Test
    @DisplayName("독서 노트 조회")
    void getBookNote() {
        // given
        bookNoteRepository.save(BookNote.builder()
                .userLibraryId(testUserLibrary.getId())
                .noteType(NoteType.FREE)
                .content("테스트 노트 내용")
                .build());

        // when
        BookNoteResponse response = bookNoteService.getBookNote(
                testUser.getId(), testUserLibrary.getId());

        // then
        assertEquals("테스트 노트 내용", response.getContent());
        assertEquals(NoteType.FREE, response.getNoteType());
    }

    @Test
    @DisplayName("독서 노트 조회 - 집중 모드 메모 포함")
    void getBookNoteWithFlowMemos() {
        // given
        bookNoteRepository.save(BookNote.builder()
                .userLibraryId(testUserLibrary.getId())
                .noteType(NoteType.FREE)
                .content("테스트 노트 내용")
                .build());

        FlowSession session = flowSessionRepository.save(FlowSession.builder()
                .accountId(testUser.getId())
                .userLibraryId(testUserLibrary.getId())
                .startPage(1)
                .build());

        flowMemoRepository.save(FlowMemo.builder()
                .flowSessionId(session.getId())
                .content("집중 모드 메모 1")
                .pageNumber(50)
                .build());

        flowMemoRepository.save(FlowMemo.builder()
                .flowSessionId(session.getId())
                .content("집중 모드 메모 2")
                .pageNumber(75)
                .build());

        // when
        BookNoteResponse response = bookNoteService.getBookNote(
                testUser.getId(), testUserLibrary.getId());

        // then
        assertEquals("테스트 노트 내용", response.getContent());
        assertEquals(2, response.getFlowMemos().size());
    }

    @Test
    @DisplayName("독서 노트 조회 - 노트 없으면 예외")
    void getBookNoteNotFound() {
        // when & then
        assertThrows(BookNoteNotFound.class, () ->
                bookNoteService.getBookNote(testUser.getId(), testUserLibrary.getId()));
    }

    @Test
    @DisplayName("독서 노트 수정")
    void updateBookNote() {
        // given
        bookNoteRepository.save(BookNote.builder()
                .userLibraryId(testUserLibrary.getId())
                .noteType(NoteType.FREE)
                .content("원본 내용")
                .build());

        UpdateBookNoteRequest request = new UpdateBookNoteRequest();
        request.setContent("수정된 내용");
        request.setNoteType(NoteType.TEMPLATE);

        // when
        BookNoteResponse response = bookNoteService.updateBookNote(
                testUser.getId(), testUserLibrary.getId(), request);

        // then
        assertEquals("수정된 내용", response.getContent());
        assertEquals(NoteType.TEMPLATE, response.getNoteType());
    }

    @Test
    @DisplayName("독서 노트 수정 - 노트 없으면 예외")
    void updateBookNoteNotFound() {
        // given
        UpdateBookNoteRequest request = new UpdateBookNoteRequest();
        request.setContent("수정 내용");

        // when & then
        assertThrows(BookNoteNotFound.class, () ->
                bookNoteService.updateBookNote(testUser.getId(), testUserLibrary.getId(), request));
    }

    @Test
    @DisplayName("독서 노트 수정 - 부분 업데이트")
    void updateBookNotePartial() {
        // given
        bookNoteRepository.save(BookNote.builder()
                .userLibraryId(testUserLibrary.getId())
                .noteType(NoteType.FREE)
                .content("원본 내용")
                .build());

        UpdateBookNoteRequest request = new UpdateBookNoteRequest();
        request.setContent("수정된 내용만");
        // noteType은 null로 유지

        // when
        BookNoteResponse response = bookNoteService.updateBookNote(
                testUser.getId(), testUserLibrary.getId(), request);

        // then
        assertEquals("수정된 내용만", response.getContent());
        assertEquals(NoteType.FREE, response.getNoteType());  // 원래 타입 유지
    }
}
