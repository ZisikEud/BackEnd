package org.zisik.edu.mail.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class MailboxSummaryResponse {

    private long unreadNoticeCount;
    private long unreadMailCount;
    private long totalUnreadCount;
    private long totalNoticeCount;
    private long totalMailCount;

    public static MailboxSummaryResponse of(long unreadNotices, long unreadMails,
                                             long totalNotices, long totalMails) {
        return MailboxSummaryResponse.builder()
                .unreadNoticeCount(unreadNotices)
                .unreadMailCount(unreadMails)
                .totalUnreadCount(unreadNotices + unreadMails)
                .totalNoticeCount(totalNotices)
                .totalMailCount(totalMails)
                .build();
    }
}
