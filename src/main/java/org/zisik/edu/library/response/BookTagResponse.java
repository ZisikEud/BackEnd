package org.zisik.edu.library.response;

import lombok.Builder;
import lombok.Getter;
import org.zisik.edu.library.domain.BookTag;

import java.time.LocalDateTime;

@Getter
@Builder
public class BookTagResponse {

    private Long id;
    private Long userLibraryId;
    private String tagName;
    private String tagColor;
    private LocalDateTime createdAt;

    public static BookTagResponse from(BookTag tag) {
        return BookTagResponse.builder()
                .id(tag.getId())
                .userLibraryId(tag.getUserLibraryId())
                .tagName(tag.getTagName())
                .tagColor(tag.getTagColor())
                .createdAt(tag.getCreatedAt())
                .build();
    }
}
