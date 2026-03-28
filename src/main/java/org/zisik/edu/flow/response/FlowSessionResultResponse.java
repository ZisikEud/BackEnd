package org.zisik.edu.flow.response;

import lombok.Builder;
import lombok.Getter;
import org.zisik.edu.flow.domain.FlowSession;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
public class FlowSessionResultResponse {

    private Long sessionId;
    private String bookTitle;
    private String bookImageUrl;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String duration;
    private Integer startPage;
    private Integer endPage;
    private Integer pagesRead;
    private Integer progressPercent;
    private List<FlowMemoResponse> memos;
    private int memoCount;

    public static FlowSessionResultResponse of(FlowSession session, String bookTitle,
                                                String bookImageUrl, Integer totalPages,
                                                List<FlowMemoResponse> memos) {
        int pagesRead = session.getPagesRead();
        int progressPercent = 0;
        if (totalPages != null && totalPages > 0 && session.getEndPage() != null) {
            progressPercent = (int) Math.round((double) session.getEndPage() / totalPages * 100);
        }

        return FlowSessionResultResponse.builder()
                .sessionId(session.getId())
                .bookTitle(bookTitle)
                .bookImageUrl(bookImageUrl)
                .startTime(session.getStartTime())
                .endTime(session.getEndTime())
                .duration(formatDuration(session.getDuration()))
                .startPage(session.getStartPage())
                .endPage(session.getEndPage())
                .pagesRead(pagesRead)
                .progressPercent(progressPercent)
                .memos(memos)
                .memoCount(memos != null ? memos.size() : 0)
                .build();
    }

    private static String formatDuration(Long seconds) {
        if (seconds == null) return "0분";

        long hours = seconds / 3600;
        long minutes = (seconds % 3600) / 60;

        if (hours > 0) {
            return String.format("%d시간 %d분", hours, minutes);
        } else {
            return String.format("%d분", minutes);
        }
    }
}
