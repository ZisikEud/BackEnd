package org.zisik.edu.flow.response;

import lombok.Builder;
import lombok.Getter;
import org.zisik.edu.flow.domain.Bookmark;

import java.time.LocalDateTime;

@Getter
@Builder
public class BookmarkResponse {

    private Long id;
    private Long userLibraryId;
    private Integer pageNumber;
    private String note;
    private LocalDateTime createdAt;

    public static BookmarkResponse from(Bookmark bookmark) {
        return BookmarkResponse.builder()
                .id(bookmark.getId())
                .userLibraryId(bookmark.getUserLibraryId())
                .pageNumber(bookmark.getPageNumber())
                .note(bookmark.getNote())
                .createdAt(bookmark.getCreatedAt())
                .build();
    }
}
