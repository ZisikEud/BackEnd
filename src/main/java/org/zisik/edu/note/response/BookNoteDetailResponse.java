package org.zisik.edu.note.response;

import lombok.Builder;
import lombok.Getter;
import org.zisik.edu.book.domain.Book;
import org.zisik.edu.flow.response.FlowMemoResponse;
import org.zisik.edu.library.domain.UserLibrary;
import org.zisik.edu.note.domain.BookNote;
import org.zisik.edu.note.domain.NoteType;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
public class BookNoteDetailResponse {

    // Book info for header
    private String bookTitle;
    private String bookAuthor;
    private String bookImageUrl;
    private Integer currentPage;
    private Integer totalPages;
    private Integer progressPercent;

    // Note info
    private Long noteId;
    private Long userLibraryId;
    private NoteType noteType;
    private String content;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Flow memos from reading sessions
    private List<FlowMemoResponse> flowMemos;
    private int flowMemoCount;

    public static BookNoteDetailResponse of(BookNote note, UserLibrary userLibrary,
                                             Book book, List<FlowMemoResponse> flowMemos) {
        int progressPercent = 0;
        if (book.getTotalPages() != null && book.getTotalPages() > 0
                && userLibrary.getCurrentPage() != null) {
            progressPercent = (int) Math.round((double) userLibrary.getCurrentPage() / book.getTotalPages() * 100);
        }

        return BookNoteDetailResponse.builder()
                // Book info
                .bookTitle(book.getTitle())
                .bookAuthor(book.getAuthor())
                .bookImageUrl(book.getImageUrl())
                .currentPage(userLibrary.getCurrentPage())
                .totalPages(book.getTotalPages())
                .progressPercent(progressPercent)
                // Note info
                .noteId(note != null ? note.getId() : null)
                .userLibraryId(userLibrary.getId())
                .noteType(note != null ? note.getNoteType() : NoteType.FREE)
                .content(note != null ? note.getContent() : "")
                .createdAt(note != null ? note.getCreatedAt() : null)
                .updatedAt(note != null ? note.getUpdatedAt() : null)
                // Flow memos
                .flowMemos(flowMemos)
                .flowMemoCount(flowMemos != null ? flowMemos.size() : 0)
                .build();
    }
}
