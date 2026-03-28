package org.zisik.edu.flow;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;
import org.zisik.edu.book.domain.Book;
import org.zisik.edu.book.repositroy.BookRepository;
import org.zisik.edu.exception.FlowSessionNotFound;
import org.zisik.edu.exception.LibraryBookNotFound;
import org.zisik.edu.flow.domain.FlowMemo;
import org.zisik.edu.flow.domain.FlowSession;
import org.zisik.edu.flow.repository.FlowMemoRepository;
import org.zisik.edu.flow.repository.FlowSessionRepository;
import org.zisik.edu.flow.request.CreateFlowMemoRequest;
import org.zisik.edu.flow.request.EndFlowSessionRequest;
import org.zisik.edu.flow.request.StartFlowSessionRequest;
import org.zisik.edu.flow.response.FlowMemoResponse;
import org.zisik.edu.flow.response.FlowSessionResponse;
import org.zisik.edu.flow.service.FlowService;
import org.zisik.edu.library.domain.ReadingStatus;
import org.zisik.edu.library.domain.UserLibrary;
import org.zisik.edu.library.repository.UserLibraryRepository;
import org.zisik.edu.user.domain.LocalAccount;
import org.zisik.edu.user.domain.Role;
import org.zisik.edu.user.repository.AccountRepository;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class FlowServiceTest {

    @Autowired
    private FlowService flowService;

    @Autowired
    private FlowSessionRepository flowSessionRepository;

    @Autowired
    private FlowMemoRepository flowMemoRepository;

    @Autowired
    private UserLibraryRepository userLibraryRepository;

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private AccountRepository accountRepository;

    private LocalAccount testUser;
    private UserLibrary testUserLibrary;

    @BeforeEach
    void setUp() {
        flowMemoRepository.deleteAll();
        flowSessionRepository.deleteAll();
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
    @DisplayName("세션 시작")
    void startSession() {
        // given
        StartFlowSessionRequest request = new StartFlowSessionRequest();
        request.setUserLibraryId(testUserLibrary.getId());
        request.setStartPage(50);
        request.setVideoUrl("https://youtube.com/test");

        // when
        FlowSessionResponse response = flowService.startSession(testUser.getId(), request);

        // then
        assertNotNull(response.getId());
        assertEquals(testUserLibrary.getId(), response.getUserLibraryId());
        assertEquals(50, response.getStartPage());
        assertNotNull(response.getStartTime());
    }

    @Test
    @DisplayName("세션 시작 - 시작 페이지 없으면 서재 현재 페이지 사용")
    void startSessionWithoutStartPage() {
        // given
        testUserLibrary.updateCurrentPage(100);
        userLibraryRepository.save(testUserLibrary);

        StartFlowSessionRequest request = new StartFlowSessionRequest();
        request.setUserLibraryId(testUserLibrary.getId());

        // when
        FlowSessionResponse response = flowService.startSession(testUser.getId(), request);

        // then
        assertEquals(100, response.getStartPage());
    }

    @Test
    @DisplayName("세션 시작 - 서재에 없는 책이면 예외")
    void startSessionLibraryBookNotFound() {
        // given
        StartFlowSessionRequest request = new StartFlowSessionRequest();
        request.setUserLibraryId(9999L);

        // when & then
        assertThrows(LibraryBookNotFound.class, () ->
                flowService.startSession(testUser.getId(), request));
    }

    @Test
    @DisplayName("세션 종료")
    void endSession() {
        // given
        FlowSession session = flowSessionRepository.save(FlowSession.builder()
                .accountId(testUser.getId())
                .userLibraryId(testUserLibrary.getId())
                .startPage(50)
                .build());

        EndFlowSessionRequest request = new EndFlowSessionRequest();
        request.setEndPage(100);

        // when
        FlowSessionResponse response = flowService.endSession(testUser.getId(), session.getId(), request);

        // then
        assertEquals(100, response.getEndPage());
        assertNotNull(response.getEndTime());
        assertNotNull(response.getDuration());
    }

    @Test
    @DisplayName("세션 종료 - 서재 책갈피 업데이트")
    void endSessionUpdatesLibraryBookmark() {
        // given
        FlowSession session = flowSessionRepository.save(FlowSession.builder()
                .accountId(testUser.getId())
                .userLibraryId(testUserLibrary.getId())
                .startPage(50)
                .build());

        EndFlowSessionRequest request = new EndFlowSessionRequest();
        request.setEndPage(100);

        // when
        flowService.endSession(testUser.getId(), session.getId(), request);

        // then
        UserLibrary updatedLibrary = userLibraryRepository.findById(testUserLibrary.getId()).orElseThrow();
        assertEquals(100, updatedLibrary.getCurrentPage());
    }

    @Test
    @DisplayName("세션 종료 - 존재하지 않는 세션이면 예외")
    void endSessionNotFound() {
        // given
        EndFlowSessionRequest request = new EndFlowSessionRequest();
        request.setEndPage(100);

        // when & then
        assertThrows(FlowSessionNotFound.class, () ->
                flowService.endSession(testUser.getId(), 9999L, request));
    }

    @Test
    @DisplayName("메모 생성")
    void createMemo() {
        // given
        FlowSession session = flowSessionRepository.save(FlowSession.builder()
                .accountId(testUser.getId())
                .userLibraryId(testUserLibrary.getId())
                .startPage(50)
                .build());

        CreateFlowMemoRequest request = new CreateFlowMemoRequest();
        request.setContent("중요한 내용입니다.");
        request.setPageNumber(75);

        // when
        FlowMemoResponse response = flowService.createMemo(testUser.getId(), session.getId(), request);

        // then
        assertNotNull(response.getId());
        assertEquals("중요한 내용입니다.", response.getContent());
        assertEquals(75, response.getPageNumber());
    }

    @Test
    @DisplayName("메모 생성 - 존재하지 않는 세션이면 예외")
    void createMemoSessionNotFound() {
        // given
        CreateFlowMemoRequest request = new CreateFlowMemoRequest();
        request.setContent("테스트 메모");

        // when & then
        assertThrows(FlowSessionNotFound.class, () ->
                flowService.createMemo(testUser.getId(), 9999L, request));
    }

    @Test
    @DisplayName("메모 목록 조회")
    void getMemos() {
        // given
        FlowSession session = flowSessionRepository.save(FlowSession.builder()
                .accountId(testUser.getId())
                .userLibraryId(testUserLibrary.getId())
                .startPage(50)
                .build());

        for (int i = 1; i <= 3; i++) {
            flowMemoRepository.save(FlowMemo.builder()
                    .flowSessionId(session.getId())
                    .content("메모 " + i)
                    .pageNumber(50 + i * 10)
                    .build());
        }

        // when
        List<FlowMemoResponse> memos = flowService.getMemos(testUser.getId(), session.getId());

        // then
        assertEquals(3, memos.size());
    }

    @Test
    @DisplayName("활성 세션 조회")
    void getActiveSession() {
        // given
        FlowSession session = flowSessionRepository.save(FlowSession.builder()
                .accountId(testUser.getId())
                .userLibraryId(testUserLibrary.getId())
                .startPage(50)
                .build());

        // when
        FlowSessionResponse response = flowService.getActiveSession(testUser.getId());

        // then
        assertNotNull(response);
        assertEquals(session.getId(), response.getId());
    }

    @Test
    @DisplayName("활성 세션 조회 - 없으면 null 반환")
    void getActiveSessionWhenNone() {
        // when
        FlowSessionResponse response = flowService.getActiveSession(testUser.getId());

        // then
        assertNull(response);
    }

    @Test
    @DisplayName("세션 상세 조회")
    void getSession() {
        // given
        FlowSession session = flowSessionRepository.save(FlowSession.builder()
                .accountId(testUser.getId())
                .userLibraryId(testUserLibrary.getId())
                .startPage(50)
                .build());

        // when
        FlowSessionResponse response = flowService.getSession(testUser.getId(), session.getId());

        // then
        assertEquals(session.getId(), response.getId());
        assertEquals(testUserLibrary.getId(), response.getUserLibraryId());
    }

    @Test
    @DisplayName("세션 상세 조회 - 존재하지 않으면 예외")
    void getSessionNotFound() {
        // when & then
        assertThrows(FlowSessionNotFound.class, () ->
                flowService.getSession(testUser.getId(), 9999L));
    }
}
