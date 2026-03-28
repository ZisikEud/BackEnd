package org.zisik.edu.note;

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
import org.zisik.edu.library.domain.ReadingStatus;
import org.zisik.edu.library.domain.UserLibrary;
import org.zisik.edu.library.repository.UserLibraryRepository;
import org.zisik.edu.note.domain.BookNote;
import org.zisik.edu.note.domain.NoteType;
import org.zisik.edu.note.repository.BookNoteRepository;
import org.zisik.edu.note.request.CreateBookNoteRequest;
import org.zisik.edu.note.request.UpdateBookNoteRequest;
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
class BookNoteControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private BookNoteRepository bookNoteRepository;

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
    void createBookNote() throws Exception {
        CreateBookNoteRequest request = new CreateBookNoteRequest();
        request.setContent("이 책에서 배운 핵심 내용입니다.");
        request.setNoteType(NoteType.FREE);

        String json = objectMapper.writeValueAsString(request);

        mockMvc.perform(post("/api/library/books/{id}/note", testUserLibrary.getId())
                        .with(user(new org.zisik.edu.config.auth.PrincipalDetails(testUser)))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.content").value("이 책에서 배운 핵심 내용입니다."))
                .andExpect(jsonPath("$.noteType").value("FREE"))
                .andDo(print());
    }

    @Test
    @DisplayName("독서 노트 조회")
    void getBookNote() throws Exception {
        bookNoteRepository.save(BookNote.builder()
                .userLibraryId(testUserLibrary.getId())
                .noteType(NoteType.FREE)
                .content("테스트 노트 내용")
                .build());

        mockMvc.perform(get("/api/library/books/{id}/note", testUserLibrary.getId())
                        .with(user(new org.zisik.edu.config.auth.PrincipalDetails(testUser))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").value("테스트 노트 내용"))
                .andExpect(jsonPath("$.noteType").value("FREE"))
                .andDo(print());
    }

    @Test
    @DisplayName("독서 노트 조회 - 노트 없으면 404")
    void getBookNoteNotFound() throws Exception {
        mockMvc.perform(get("/api/library/books/{id}/note", testUserLibrary.getId())
                        .with(user(new org.zisik.edu.config.auth.PrincipalDetails(testUser))))
                .andExpect(status().isNotFound())
                .andDo(print());
    }

    @Test
    @DisplayName("독서 노트 수정")
    void updateBookNote() throws Exception {
        bookNoteRepository.save(BookNote.builder()
                .userLibraryId(testUserLibrary.getId())
                .noteType(NoteType.FREE)
                .content("원본 내용")
                .build());

        UpdateBookNoteRequest request = new UpdateBookNoteRequest();
        request.setContent("수정된 내용");
        request.setNoteType(NoteType.TEMPLATE);

        String json = objectMapper.writeValueAsString(request);

        mockMvc.perform(patch("/api/library/books/{id}/note", testUserLibrary.getId())
                        .with(user(new org.zisik.edu.config.auth.PrincipalDetails(testUser)))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").value("수정된 내용"))
                .andExpect(jsonPath("$.noteType").value("TEMPLATE"))
                .andDo(print());
    }

    @Test
    @DisplayName("독서 노트 생성 - 이미 존재하면 업데이트")
    void createBookNoteAlreadyExists() throws Exception {
        bookNoteRepository.save(BookNote.builder()
                .userLibraryId(testUserLibrary.getId())
                .noteType(NoteType.FREE)
                .content("기존 내용")
                .build());

        CreateBookNoteRequest request = new CreateBookNoteRequest();
        request.setContent("새로운 내용");
        request.setNoteType(NoteType.TEMPLATE);

        String json = objectMapper.writeValueAsString(request);

        mockMvc.perform(post("/api/library/books/{id}/note", testUserLibrary.getId())
                        .with(user(new org.zisik.edu.config.auth.PrincipalDetails(testUser)))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.content").value("새로운 내용"))
                .andExpect(jsonPath("$.noteType").value("TEMPLATE"))
                .andDo(print());
    }
}
