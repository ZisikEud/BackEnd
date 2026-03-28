package org.zisik.edu.library;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import org.zisik.edu.book.domain.Book;
import org.zisik.edu.book.repositroy.BookRepository;
import org.zisik.edu.library.domain.ReadingStatus;
import org.zisik.edu.library.domain.UserLibrary;
import org.zisik.edu.library.repository.UserLibraryRepository;
import org.zisik.edu.library.request.AddBookToLibraryRequest;
import org.zisik.edu.library.request.UpdateLibraryBookRequest;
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
class LibraryControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private UserLibraryRepository userLibraryRepository;

    @Autowired
    private AccountRepository accountRepository;

    private LocalAccount testUser;
    private Book testBook;

    @BeforeEach
    void setUp() {
        userLibraryRepository.deleteAll();
        bookRepository.deleteAll();

        // 테스트 사용자 생성
        testUser = LocalAccount.builder()
                .accountId("testuser")
                .password("password")
                .email("test@test.com")
                .username("테스트유저")
                .role(Role.USER)
                .build();
        accountRepository.save(testUser);

        // 테스트 책 생성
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
    void addBookToLibrary() throws Exception {
        // given
        AddBookToLibraryRequest request = new AddBookToLibraryRequest();
        request.setBookId(testBook.getId());
        request.setStatus(ReadingStatus.PLAN_TO_READ);

        String json = objectMapper.writeValueAsString(request);

        // when & then
        mockMvc.perform(post("/api/library/books")
                        .with(user(new org.zisik.edu.config.auth.PrincipalDetails(testUser)))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.bookId").value(testBook.getId()))
                .andExpect(jsonPath("$.bookTitle").value("테스트 책"))
                .andExpect(jsonPath("$.status").value("PLAN_TO_READ"))
                .andExpect(jsonPath("$.currentPage").value(0))
                .andDo(print());
    }

    @Test
    @DisplayName("서재에 책 추가 - 이미 등록된 책")
    void addBookToLibraryAlreadyExists() throws Exception {
        // given
        userLibraryRepository.save(UserLibrary.builder()
                .accountId(testUser.getId())
                .bookId(testBook.getId())
                .status(ReadingStatus.READING)
                .build());

        AddBookToLibraryRequest request = new AddBookToLibraryRequest();
        request.setBookId(testBook.getId());

        String json = objectMapper.writeValueAsString(request);

        // when & then
        mockMvc.perform(post("/api/library/books")
                        .with(user(new org.zisik.edu.config.auth.PrincipalDetails(testUser)))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isConflict())
                .andDo(print());
    }

    @Test
    @DisplayName("서재 목록 조회")
    void getLibraryBooks() throws Exception {
        // given
        for (int i = 1; i <= 3; i++) {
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

        // when & then
        mockMvc.perform(get("/api/library/books")
                        .with(user(new org.zisik.edu.config.auth.PrincipalDetails(testUser)))
                        .param("page", "1")
                        .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(3))
                .andDo(print());
    }

    @Test
    @DisplayName("서재 목록 조회 - 상태별 필터")
    void getLibraryBooksByStatus() throws Exception {
        // given
        Book book1 = bookRepository.save(Book.builder().title("책1").isManualEntry(true).build());
        Book book2 = bookRepository.save(Book.builder().title("책2").isManualEntry(true).build());
        Book book3 = bookRepository.save(Book.builder().title("책3").isManualEntry(true).build());

        userLibraryRepository.save(UserLibrary.builder()
                .accountId(testUser.getId()).bookId(book1.getId()).status(ReadingStatus.READING).build());
        userLibraryRepository.save(UserLibrary.builder()
                .accountId(testUser.getId()).bookId(book2.getId()).status(ReadingStatus.READING).build());
        userLibraryRepository.save(UserLibrary.builder()
                .accountId(testUser.getId()).bookId(book3.getId()).status(ReadingStatus.COMPLETE).build());

        // when & then
        mockMvc.perform(get("/api/library/books")
                        .with(user(new org.zisik.edu.config.auth.PrincipalDetails(testUser)))
                        .param("status", "READING"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(2))
                .andDo(print());
    }

    @Test
    @DisplayName("서재 책 상세 조회")
    void getLibraryBook() throws Exception {
        // given
        UserLibrary userLibrary = userLibraryRepository.save(UserLibrary.builder()
                .accountId(testUser.getId())
                .bookId(testBook.getId())
                .status(ReadingStatus.READING)
                .build());

        // when & then
        mockMvc.perform(get("/api/library/books/{id}", userLibrary.getId())
                        .with(user(new org.zisik.edu.config.auth.PrincipalDetails(testUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(userLibrary.getId()))
                .andExpect(jsonPath("$.bookTitle").value("테스트 책"))
                .andDo(print());
    }

    @Test
    @DisplayName("서재 책 수정 - 상태 변경")
    void updateLibraryBookStatus() throws Exception {
        // given
        UserLibrary userLibrary = userLibraryRepository.save(UserLibrary.builder()
                .accountId(testUser.getId())
                .bookId(testBook.getId())
                .status(ReadingStatus.PLAN_TO_READ)
                .build());

        UpdateLibraryBookRequest request = new UpdateLibraryBookRequest();
        request.setStatus(ReadingStatus.READING);

        String json = objectMapper.writeValueAsString(request);

        // when & then
        mockMvc.perform(patch("/api/library/books/{id}", userLibrary.getId())
                        .with(user(new org.zisik.edu.config.auth.PrincipalDetails(testUser)))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("READING"))
                .andDo(print());
    }

    @Test
    @DisplayName("서재 책 수정 - 페이지/별점 변경")
    void updateLibraryBookPageAndRating() throws Exception {
        // given
        UserLibrary userLibrary = userLibraryRepository.save(UserLibrary.builder()
                .accountId(testUser.getId())
                .bookId(testBook.getId())
                .status(ReadingStatus.READING)
                .build());

        UpdateLibraryBookRequest request = new UpdateLibraryBookRequest();
        request.setCurrentPage(150);
        request.setUserRating(5);

        String json = objectMapper.writeValueAsString(request);

        // when & then
        mockMvc.perform(patch("/api/library/books/{id}", userLibrary.getId())
                        .with(user(new org.zisik.edu.config.auth.PrincipalDetails(testUser)))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentPage").value(150))
                .andExpect(jsonPath("$.userRating").value(5))
                .andDo(print());
    }

    @Test
    @DisplayName("서재에서 책 제거")
    void removeFromLibrary() throws Exception {
        // given
        UserLibrary userLibrary = userLibraryRepository.save(UserLibrary.builder()
                .accountId(testUser.getId())
                .bookId(testBook.getId())
                .status(ReadingStatus.READING)
                .build());

        // when & then
        mockMvc.perform(delete("/api/library/books/{id}", userLibrary.getId())
                        .with(user(new org.zisik.edu.config.auth.PrincipalDetails(testUser))))
                .andExpect(status().isNoContent())
                .andDo(print());
    }

    @Test
    @DisplayName("재독 시작")
    void startReread() throws Exception {
        // given
        UserLibrary userLibrary = userLibraryRepository.save(UserLibrary.builder()
                .accountId(testUser.getId())
                .bookId(testBook.getId())
                .status(ReadingStatus.COMPLETE)
                .build());
        userLibrary.updateCurrentPage(300);

        // when & then
        mockMvc.perform(post("/api/library/books/{id}/reread", userLibrary.getId())
                        .with(user(new org.zisik.edu.config.auth.PrincipalDetails(testUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("READING"))
                .andExpect(jsonPath("$.currentPage").value(0))
                .andExpect(jsonPath("$.rereadCount").value(1))
                .andDo(print());
    }
}
