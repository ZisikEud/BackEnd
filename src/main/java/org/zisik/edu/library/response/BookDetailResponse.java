package org.zisik.edu.library.response;

import lombok.Builder;
import lombok.Getter;
import org.zisik.edu.book.domain.Book;
import org.zisik.edu.library.domain.ReadingStatus;
import org.zisik.edu.library.domain.UserLibrary;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
public class BookDetailResponse {

    // Book info
    private Long bookId;
    private String isbn;
    private String title;
    private String author;
    private String category;
    private String genre;
    private String imageUrl;
    private String description;
    private String publisher;
    private LocalDateTime publishedDate;
    private Integer totalPages;
    private Double rating;

    // User library info
    private Long userLibraryId;
    private ReadingStatus status;
    private Integer currentPage;
    private Integer userRating;
    private Integer progressPercent;
    private String userMemo;
    private Boolean isFavorite;
    private LocalDateTime registeredAt;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
    private Integer rereadCount;

    // Tags
    private List<BookTagResponse> tags;

    // Statistics
    private Long totalReadingTime;
    private String formattedReadingTime;
    private Integer sessionCount;

    public static BookDetailResponse of(UserLibrary userLibrary, Book book,
                                         List<BookTagResponse> tags,
                                         Long totalReadingTime, Integer sessionCount) {
        int progressPercent = 0;
        if (book.getTotalPages() != null && book.getTotalPages() > 0
                && userLibrary.getCurrentPage() != null) {
            progressPercent = (int) Math.round((double) userLibrary.getCurrentPage() / book.getTotalPages() * 100);
        }

        return BookDetailResponse.builder()
                // Book info
                .bookId(book.getId())
                .isbn(book.getIsbn())
                .title(book.getTitle())
                .author(book.getAuthor())
                .category(book.getCategory())
                .genre(book.getGenre())
                .imageUrl(book.getImageUrl())
                .description(book.getDescription())
                .publisher(book.getPublisher())
                .publishedDate(book.getPublishedDate())
                .totalPages(book.getTotalPages())
                .rating(book.getRating())
                // User library info
                .userLibraryId(userLibrary.getId())
                .status(userLibrary.getStatus())
                .currentPage(userLibrary.getCurrentPage())
                .userRating(userLibrary.getUserRating())
                .progressPercent(progressPercent)
                .userMemo(userLibrary.getUserMemo())
                .isFavorite(userLibrary.getIsFavorite())
                .registeredAt(userLibrary.getRegisteredAt())
                .startedAt(userLibrary.getStartedAt())
                .completedAt(userLibrary.getCompletedAt())
                .rereadCount(userLibrary.getRereadCount())
                // Tags
                .tags(tags)
                // Statistics
                .totalReadingTime(totalReadingTime != null ? totalReadingTime : 0)
                .formattedReadingTime(formatDuration(totalReadingTime != null ? totalReadingTime : 0))
                .sessionCount(sessionCount != null ? sessionCount : 0)
                .build();
    }

    private static String formatDuration(long seconds) {
        long hours = seconds / 3600;
        long minutes = (seconds % 3600) / 60;

        if (hours > 0) {
            return String.format("%d시간 %d분", hours, minutes);
        } else {
            return String.format("%d분", minutes);
        }
    }
}
