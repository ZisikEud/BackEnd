package org.zisik.edu.library.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.zisik.edu.book.domain.Book;
import org.zisik.edu.book.repositroy.BookRepository;
import org.zisik.edu.exception.BookNotFound;
import org.zisik.edu.exception.LibraryBookNotFound;
import org.zisik.edu.flow.repository.FlowSessionRepository;
import org.zisik.edu.library.domain.UserLibrary;
import org.zisik.edu.library.repository.BookTagRepository;
import org.zisik.edu.library.repository.UserLibraryRepository;
import org.zisik.edu.library.response.BookDetailResponse;
import org.zisik.edu.library.response.BookTagResponse;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BookDetailService {

    private final UserLibraryRepository userLibraryRepository;
    private final BookRepository bookRepository;
    private final BookTagRepository bookTagRepository;
    private final FlowSessionRepository flowSessionRepository;

    public BookDetailResponse getBookDetail(Long accountId, Long userLibraryId) {
        UserLibrary userLibrary = userLibraryRepository.findById(userLibraryId)
                .filter(ul -> ul.getAccountId().equals(accountId))
                .orElseThrow(LibraryBookNotFound::new);

        Book book = bookRepository.findById(userLibrary.getBookId())
                .orElseThrow(BookNotFound::new);

        List<BookTagResponse> tags = bookTagRepository.findByUserLibraryId(userLibraryId)
                .stream()
                .map(BookTagResponse::from)
                .toList();

        Long totalReadingTime = flowSessionRepository.getTotalDurationByUserLibraryId(userLibraryId);
        Integer sessionCount = flowSessionRepository.countByUserLibraryId(userLibraryId);

        return BookDetailResponse.of(userLibrary, book, tags, totalReadingTime, sessionCount);
    }
}
