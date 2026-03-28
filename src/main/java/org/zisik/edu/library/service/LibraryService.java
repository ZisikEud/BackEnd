package org.zisik.edu.library.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.zisik.edu.book.domain.Book;
import org.zisik.edu.book.repositroy.BookRepository;
import org.zisik.edu.exception.AlreadyInLibrary;
import org.zisik.edu.exception.BookNotFound;
import org.zisik.edu.exception.LibraryBookNotFound;
import org.zisik.edu.library.domain.ReadingStatus;
import org.zisik.edu.library.domain.UserLibrary;
import org.zisik.edu.library.repository.UserLibraryRepository;
import org.zisik.edu.library.request.AddBookToLibraryRequest;
import org.zisik.edu.library.request.LibrarySearchRequest;
import org.zisik.edu.library.request.UpdateLibraryBookRequest;
import org.zisik.edu.library.response.LibraryStatsResponse;
import org.zisik.edu.library.response.UserLibraryResponse;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class LibraryService {

    private final UserLibraryRepository userLibraryRepository;
    private final BookRepository bookRepository;

    @Transactional
    public UserLibraryResponse addBookToLibrary(Long accountId, AddBookToLibraryRequest request) {
        Book book = bookRepository.findById(request.getBookId())
                .orElseThrow(BookNotFound::new);

        if (userLibraryRepository.existsByAccountIdAndBookId(accountId, request.getBookId())) {
            throw new AlreadyInLibrary();
        }

        UserLibrary userLibrary = UserLibrary.builder()
                .accountId(accountId)
                .bookId(request.getBookId())
                .status(request.getStatus())
                .build();

        userLibraryRepository.save(userLibrary);
        return UserLibraryResponse.from(userLibrary, book);
    }

    public Page<UserLibraryResponse> getLibraryBooks(Long accountId, ReadingStatus status, Pageable pageable) {
        Page<UserLibrary> libraries;

        if (status != null) {
            libraries = userLibraryRepository.findByAccountIdAndStatus(accountId, status, pageable);
        } else {
            libraries = userLibraryRepository.findByAccountId(accountId, pageable);
        }

        return libraries.map(ul -> {
            Book book = bookRepository.findById(ul.getBookId())
                    .orElseThrow(BookNotFound::new);
            return UserLibraryResponse.from(ul, book);
        });
    }

    public UserLibraryResponse getLibraryBook(Long accountId, Long libraryBookId) {
        UserLibrary userLibrary = userLibraryRepository.findById(libraryBookId)
                .filter(ul -> ul.getAccountId().equals(accountId))
                .orElseThrow(LibraryBookNotFound::new);

        Book book = bookRepository.findById(userLibrary.getBookId())
                .orElseThrow(BookNotFound::new);

        return UserLibraryResponse.from(userLibrary, book);
    }

    @Transactional
    public UserLibraryResponse updateLibraryBook(Long accountId, Long libraryBookId, UpdateLibraryBookRequest request) {
        UserLibrary userLibrary = userLibraryRepository.findById(libraryBookId)
                .filter(ul -> ul.getAccountId().equals(accountId))
                .orElseThrow(LibraryBookNotFound::new);

        if (request.getStatus() != null) {
            userLibrary.updateStatus(request.getStatus());
        }
        if (request.getCurrentPage() != null) {
            userLibrary.updateCurrentPage(request.getCurrentPage());
        }
        if (request.getUserRating() != null) {
            userLibrary.updateUserRating(request.getUserRating());
        }
        if (request.getUserMemo() != null) {
            userLibrary.updateUserMemo(request.getUserMemo());
        }
        if (request.getIsFavorite() != null) {
            userLibrary.setFavorite(request.getIsFavorite());
        }

        Book book = bookRepository.findById(userLibrary.getBookId())
                .orElseThrow(BookNotFound::new);

        return UserLibraryResponse.from(userLibrary, book);
    }

    @Transactional
    public void removeFromLibrary(Long accountId, Long libraryBookId) {
        UserLibrary userLibrary = userLibraryRepository.findById(libraryBookId)
                .filter(ul -> ul.getAccountId().equals(accountId))
                .orElseThrow(LibraryBookNotFound::new);

        userLibraryRepository.delete(userLibrary);
    }

    @Transactional
    public UserLibraryResponse startReread(Long accountId, Long libraryBookId) {
        UserLibrary userLibrary = userLibraryRepository.findById(libraryBookId)
                .filter(ul -> ul.getAccountId().equals(accountId))
                .orElseThrow(LibraryBookNotFound::new);

        userLibrary.startReread();

        Book book = bookRepository.findById(userLibrary.getBookId())
                .orElseThrow(BookNotFound::new);

        return UserLibraryResponse.from(userLibrary, book);
    }

    public List<UserLibraryResponse> getCurrentlyReading(Long accountId) {
        return userLibraryRepository.findCurrentlyReading(accountId).stream()
                .map(ul -> {
                    Book book = bookRepository.findById(ul.getBookId())
                            .orElseThrow(BookNotFound::new);
                    return UserLibraryResponse.from(ul, book);
                })
                .toList();
    }

    public List<UserLibraryResponse> searchLibrary(Long accountId, LibrarySearchRequest request) {
        List<UserLibrary> libraries;

        // 기본 필터링
        if (request.getStatus() != null) {
            libraries = userLibraryRepository.findByAccountIdAndStatus(accountId, request.getStatus());
        } else if (Boolean.TRUE.equals(request.getIsFavorite())) {
            libraries = userLibraryRepository.findFavorites(accountId);
        } else {
            libraries = userLibraryRepository.findByAccountId(accountId, Pageable.unpaged()).getContent();
        }

        // 책 정보 조회 및 필터링
        List<UserLibraryResponse> results = libraries.stream()
                .map(ul -> {
                    Book book = bookRepository.findById(ul.getBookId()).orElse(null);
                    if (book == null) return null;

                    // 검색어 필터
                    if (request.getQuery() != null && !request.getQuery().isBlank()) {
                        String query = request.getQuery().toLowerCase();
                        boolean matches = (book.getTitle() != null && book.getTitle().toLowerCase().contains(query))
                                || (book.getAuthor() != null && book.getAuthor().toLowerCase().contains(query));
                        if (!matches) return null;
                    }

                    // 카테고리 필터
                    if (request.getCategory() != null && !request.getCategory().isBlank()) {
                        if (book.getCategory() == null || !book.getCategory().equals(request.getCategory())) {
                            return null;
                        }
                    }

                    return UserLibraryResponse.from(ul, book);
                })
                .filter(r -> r != null)
                .collect(Collectors.toList());

        // 정렬
        if (request.getSortBy() != null) {
            Comparator<UserLibraryResponse> comparator = getComparator(request.getSortBy());
            if ("desc".equalsIgnoreCase(request.getSortDirection())) {
                comparator = comparator.reversed();
            }
            results.sort(comparator);
        }

        return results;
    }

    private Comparator<UserLibraryResponse> getComparator(String sortBy) {
        return switch (sortBy.toLowerCase()) {
            case "title" -> Comparator.comparing(UserLibraryResponse::getBookTitle,
                    Comparator.nullsLast(String::compareToIgnoreCase));
            case "author" -> Comparator.comparing(UserLibraryResponse::getBookAuthor,
                    Comparator.nullsLast(String::compareToIgnoreCase));
            case "progress" -> Comparator.comparing(UserLibraryResponse::getProgressPercent,
                    Comparator.nullsLast(Integer::compareTo));
            default -> Comparator.comparing(UserLibraryResponse::getRegisteredAt,
                    Comparator.nullsLast(Comparator.reverseOrder()));
        };
    }

    public LibraryStatsResponse getLibraryStats(Long accountId) {
        Long total = userLibraryRepository.countByAccountId(accountId);
        Long planToRead = userLibraryRepository.countByAccountIdAndStatus(accountId, ReadingStatus.PLAN_TO_READ);
        Long reading = userLibraryRepository.countByAccountIdAndStatus(accountId, ReadingStatus.READING);
        Long complete = userLibraryRepository.countByAccountIdAndStatus(accountId, ReadingStatus.COMPLETE);
        Long dropped = userLibraryRepository.countByAccountIdAndStatus(accountId, ReadingStatus.DROPPED);
        Long favorite = (long) userLibraryRepository.findFavorites(accountId).size();

        return LibraryStatsResponse.of(total, planToRead, reading, complete, dropped, favorite);
    }

    @Transactional
    public UserLibraryResponse toggleFavorite(Long accountId, Long libraryBookId) {
        UserLibrary userLibrary = userLibraryRepository.findById(libraryBookId)
                .filter(ul -> ul.getAccountId().equals(accountId))
                .orElseThrow(LibraryBookNotFound::new);

        userLibrary.toggleFavorite();

        Book book = bookRepository.findById(userLibrary.getBookId())
                .orElseThrow(BookNotFound::new);

        return UserLibraryResponse.from(userLibrary, book);
    }

    public List<String> getAllCategories(Long accountId) {
        return userLibraryRepository.findByAccountId(accountId, Pageable.unpaged()).getContent().stream()
                .map(ul -> bookRepository.findById(ul.getBookId()).orElse(null))
                .filter(book -> book != null && book.getCategory() != null)
                .map(Book::getCategory)
                .distinct()
                .sorted()
                .toList();
    }
}
