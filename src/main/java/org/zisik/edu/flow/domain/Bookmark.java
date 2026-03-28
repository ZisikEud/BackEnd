package org.zisik.edu.flow.domain;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Bookmark {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userLibraryId;
    private Integer pageNumber;
    private String note;
    private LocalDateTime createdAt;

    @Builder
    public Bookmark(Long userLibraryId, Integer pageNumber, String note) {
        this.userLibraryId = userLibraryId;
        this.pageNumber = pageNumber;
        this.note = note;
        this.createdAt = LocalDateTime.now();
    }

    public void updatePageNumber(Integer pageNumber) {
        this.pageNumber = pageNumber;
    }

    public void updateNote(String note) {
        this.note = note;
    }
}
