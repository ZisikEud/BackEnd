package org.zisik.edu.flow;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import org.zisik.edu.book.domain.Book;
import org.zisik.edu.book.repositroy.BookRepository;
import org.zisik.edu.flow.domain.FlowMemo;
import org.zisik.edu.flow.domain.FlowSession;
import org.zisik.edu.flow.repository.FlowMemoRepository;
import org.zisik.edu.flow.repository.FlowSessionRepository;
import org.zisik.edu.flow.request.CreateFlowMemoRequest;
import org.zisik.edu.flow.request.EndFlowSessionRequest;
import org.zisik.edu.flow.request.StartFlowSessionRequest;
import org.zisik.edu.library.domain.ReadingStatus;
import org.zisik.edu.library.domain.UserLibrary;
import org.zisik.edu.library.repository.UserLibraryRepository;
import org.zisik.edu.user.domain.LocalAccount;
import org.zisik.edu.user.domain.Role;
import org.zisik.edu.user.repository.AccountRepository;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class FlowControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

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
    @DisplayName("집중 모드 세션 시작")
    void startSession() throws Exception {
        StartFlowSessionRequest request = new StartFlowSessionRequest();
        request.setUserLibraryId(testUserLibrary.getId());
        request.setStartPage(50);

        String json = objectMapper.writeValueAsString(request);

        mockMvc.perform(post("/api/flow/sessions/start")
                        .with(user(new org.zisik.edu.config.auth.PrincipalDetails(testUser)))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.userLibraryId").value(testUserLibrary.getId()))
                .andExpect(jsonPath("$.startPage").value(50))
                .andExpect(jsonPath("$.startTime").exists())
                .andDo(print());
    }

    @Test
    @DisplayName("집중 모드 세션 시작 - 시작 페이지 생략시 서재 현재 페이지 사용")
    void startSessionWithoutStartPage() throws Exception {
        testUserLibrary.updateCurrentPage(100);
        userLibraryRepository.save(testUserLibrary);

        StartFlowSessionRequest request = new StartFlowSessionRequest();
        request.setUserLibraryId(testUserLibrary.getId());

        String json = objectMapper.writeValueAsString(request);

        mockMvc.perform(post("/api/flow/sessions/start")
                        .with(user(new org.zisik.edu.config.auth.PrincipalDetails(testUser)))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.startPage").value(100))
                .andDo(print());
    }

    @Test
    @DisplayName("집중 모드 세션 종료")
    void endSession() throws Exception {
        FlowSession session = flowSessionRepository.save(FlowSession.builder()
                .accountId(testUser.getId())
                .userLibraryId(testUserLibrary.getId())
                .startPage(50)
                .build());

        EndFlowSessionRequest request = new EndFlowSessionRequest();
        request.setEndPage(100);

        String json = objectMapper.writeValueAsString(request);

        mockMvc.perform(post("/api/flow/sessions/{id}/end", session.getId())
                        .with(user(new org.zisik.edu.config.auth.PrincipalDetails(testUser)))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.endPage").value(100))
                .andExpect(jsonPath("$.endTime").exists())
                .andExpect(jsonPath("$.duration").exists())
                .andDo(print());
    }

    @Test
    @DisplayName("메모 작성")
    void createMemo() throws Exception {
        FlowSession session = flowSessionRepository.save(FlowSession.builder()
                .accountId(testUser.getId())
                .userLibraryId(testUserLibrary.getId())
                .startPage(50)
                .build());

        CreateFlowMemoRequest request = new CreateFlowMemoRequest();
        request.setContent("중요한 내용입니다.");
        request.setPageNumber(75);

        String json = objectMapper.writeValueAsString(request);

        mockMvc.perform(post("/api/flow/sessions/{id}/memos", session.getId())
                        .with(user(new org.zisik.edu.config.auth.PrincipalDetails(testUser)))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.content").value("중요한 내용입니다."))
                .andExpect(jsonPath("$.pageNumber").value(75))
                .andDo(print());
    }

    @Test
    @DisplayName("메모 목록 조회")
    void getMemos() throws Exception {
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

        mockMvc.perform(get("/api/flow/sessions/{id}/memos", session.getId())
                        .with(user(new org.zisik.edu.config.auth.PrincipalDetails(testUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3))
                .andDo(print());
    }

    @Test
    @DisplayName("활성 세션 조회")
    void getActiveSession() throws Exception {
        FlowSession session = flowSessionRepository.save(FlowSession.builder()
                .accountId(testUser.getId())
                .userLibraryId(testUserLibrary.getId())
                .startPage(50)
                .build());

        mockMvc.perform(get("/api/flow/sessions/active")
                        .with(user(new org.zisik.edu.config.auth.PrincipalDetails(testUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(session.getId()))
                .andDo(print());
    }

    @Test
    @DisplayName("세션 상세 조회")
    void getSession() throws Exception {
        FlowSession session = flowSessionRepository.save(FlowSession.builder()
                .accountId(testUser.getId())
                .userLibraryId(testUserLibrary.getId())
                .startPage(50)
                .build());

        mockMvc.perform(get("/api/flow/sessions/{id}", session.getId())
                        .with(user(new org.zisik.edu.config.auth.PrincipalDetails(testUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(session.getId()))
                .andExpect(jsonPath("$.userLibraryId").value(testUserLibrary.getId()))
                .andDo(print());
    }

    @Test
    @DisplayName("세션 조회 - 존재하지 않는 세션")
    void getSessionNotFound() throws Exception {
        mockMvc.perform(get("/api/flow/sessions/{id}", 9999L)
                        .with(user(new org.zisik.edu.config.auth.PrincipalDetails(testUser))))
                .andExpect(status().isNotFound())
                .andDo(print());
    }
}
