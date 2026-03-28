package org.zisik.edu.book;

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
import org.zisik.edu.book.request.ManualBookCreateRequest;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class BookControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private BookRepository bookRepository;

    @BeforeEach
    void clean() {
        bookRepository.deleteAll();
    }

    @Test
    @DisplayName("직접 책 등록")
    void createManualBook() throws Exception {
        // given
        ManualBookCreateRequest request = new ManualBookCreateRequest();
        request.setTitle("테스트 책");
        request.setAuthor("테스트 저자");
        request.setIsbn("9781234567890");
        request.setCategory("소설");
        request.setGenre("판타지");
        request.setPublisher("테스트 출판사");
        request.setTotalPages(300);

        String json = objectMapper.writeValueAsString(request);

        // when & then
        mockMvc.perform(post("/api/books/manual")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("테스트 책"))
                .andExpect(jsonPath("$.author").value("테스트 저자"))
                .andExpect(jsonPath("$.isbn").value("9781234567890"))
                .andExpect(jsonPath("$.isManualEntry").value(true))
                .andDo(print());
    }

    @Test
    @DisplayName("직접 책 등록 - 제목 없으면 실패")
    void createManualBookWithoutTitle() throws Exception {
        // given
        ManualBookCreateRequest request = new ManualBookCreateRequest();
        request.setAuthor("테스트 저자");

        String json = objectMapper.writeValueAsString(request);

        // when & then
        mockMvc.perform(post("/api/books/manual")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json))
                .andExpect(status().isBadRequest())
                .andDo(print());
    }

    @Test
    @DisplayName("ID로 책 조회")
    void getBookById() throws Exception {
        // given
        Book book = Book.builder()
                .title("테스트 책")
                .author("테스트 저자")
                .isbn("9781234567890")
                .totalPages(200)
                .isManualEntry(true)
                .build();
        bookRepository.save(book);

        // when & then
        mockMvc.perform(get("/api/books/{id}", book.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(book.getId()))
                .andExpect(jsonPath("$.title").value("테스트 책"))
                .andDo(print());
    }

    @Test
    @DisplayName("ID로 책 조회 - 존재하지 않는 책")
    void getBookByIdNotFound() throws Exception {
        // when & then
        mockMvc.perform(get("/api/books/{id}", 9999L))
                .andExpect(status().isNotFound())
                .andDo(print());
    }

    @Test
    @DisplayName("ISBN으로 책 조회")
    void getBookByIsbn() throws Exception {
        // given
        Book book = Book.builder()
                .title("테스트 책")
                .author("테스트 저자")
                .isbn("9781234567890")
                .totalPages(200)
                .isManualEntry(true)
                .build();
        bookRepository.save(book);

        // when & then
        mockMvc.perform(get("/api/books/isbn/{isbn}", "9781234567890"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.isbn").value("9781234567890"))
                .andExpect(jsonPath("$.title").value("테스트 책"))
                .andDo(print());
    }

    @Test
    @DisplayName("로컬 DB 책 검색")
    void searchBooks() throws Exception {
        // given
        for (int i = 1; i <= 5; i++) {
            Book book = Book.builder()
                    .title("자바 프로그래밍 " + i)
                    .author("저자 " + i)
                    .isbn("978123456789" + i)
                    .isManualEntry(true)
                    .build();
            bookRepository.save(book);
        }

        Book pythonBook = Book.builder()
                .title("파이썬 입문")
                .author("홍길동")
                .isbn("9789876543210")
                .isManualEntry(true)
                .build();
        bookRepository.save(pythonBook);

        // when & then - 제목으로 검색
        mockMvc.perform(get("/api/books/search")
                        .param("query", "자바")
                        .param("page", "1")
                        .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(5))
                .andDo(print());

        // 저자로 검색
        mockMvc.perform(get("/api/books/search")
                        .param("query", "홍길동")
                        .param("page", "1")
                        .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(1))
                .andExpect(jsonPath("$.content[0].title").value("파이썬 입문"))
                .andDo(print());
    }

    @Test
    @DisplayName("로컬 DB 책 검색 - 결과 없음")
    void searchBooksNoResult() throws Exception {
        // when & then
        mockMvc.perform(get("/api/books/search")
                        .param("query", "존재하지않는책")
                        .param("page", "1")
                        .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(0))
                .andDo(print());
    }
}
