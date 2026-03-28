package org.zisik.edu.home.response;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class QuickActionResponse {

    private Long currentlyReadingBookId;
    private Long currentlyReadingLibraryId;
    private String currentlyReadingTitle;
    private boolean hasActiveSession;
    private Long activeSessionId;

    public static QuickActionResponse of(Long bookId, Long libraryId, String title,
                                          boolean hasActiveSession, Long activeSessionId) {
        return QuickActionResponse.builder()
                .currentlyReadingBookId(bookId)
                .currentlyReadingLibraryId(libraryId)
                .currentlyReadingTitle(title)
                .hasActiveSession(hasActiveSession)
                .activeSessionId(activeSessionId)
                .build();
    }
}
