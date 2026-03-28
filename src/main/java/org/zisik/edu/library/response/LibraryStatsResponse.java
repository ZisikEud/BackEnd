package org.zisik.edu.library.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class LibraryStatsResponse {

    private Long totalBooks;
    private Long planToReadCount;
    private Long readingCount;
    private Long completeCount;
    private Long droppedCount;
    private Long favoriteCount;

    public static LibraryStatsResponse of(Long total, Long planToRead, Long reading,
                                           Long complete, Long dropped, Long favorite) {
        return LibraryStatsResponse.builder()
                .totalBooks(total != null ? total : 0)
                .planToReadCount(planToRead != null ? planToRead : 0)
                .readingCount(reading != null ? reading : 0)
                .completeCount(complete != null ? complete : 0)
                .droppedCount(dropped != null ? dropped : 0)
                .favoriteCount(favorite != null ? favorite : 0)
                .build();
    }
}
