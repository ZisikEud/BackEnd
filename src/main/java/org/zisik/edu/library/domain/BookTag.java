package org.zisik.edu.library.domain;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(uniqueConstraints = @UniqueConstraint(columnNames = {"userLibraryId", "tagName"}))
public class BookTag {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userLibraryId;
    private String tagName;
    private String tagColor;
    private LocalDateTime createdAt;

    @Builder
    public BookTag(Long userLibraryId, String tagName, String tagColor) {
        this.userLibraryId = userLibraryId;
        this.tagName = tagName;
        this.tagColor = tagColor;
        this.createdAt = LocalDateTime.now();
    }

    public void updateTagName(String tagName) {
        this.tagName = tagName;
    }

    public void updateTagColor(String tagColor) {
        this.tagColor = tagColor;
    }
}
