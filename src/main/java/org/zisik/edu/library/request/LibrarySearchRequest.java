package org.zisik.edu.library.request;

import lombok.Getter;
import lombok.Setter;
import org.zisik.edu.library.domain.ReadingStatus;

@Getter
@Setter
public class LibrarySearchRequest {

    private String query;           // 검색어 (제목, 저자)
    private ReadingStatus status;   // 읽기 상태 필터
    private String category;        // 카테고리 필터
    private Boolean isFavorite;     // 즐겨찾기 필터
    private String sortBy;          // 정렬 기준 (registeredAt, title, author, progress)
    private String sortDirection;   // 정렬 방향 (asc, desc)
}
