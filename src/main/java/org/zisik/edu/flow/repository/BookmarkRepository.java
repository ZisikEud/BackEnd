package org.zisik.edu.flow.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.zisik.edu.flow.domain.Bookmark;

import java.util.List;
import java.util.Optional;

public interface BookmarkRepository extends JpaRepository<Bookmark, Long> {

    List<Bookmark> findByUserLibraryIdOrderByPageNumberAsc(Long userLibraryId);

    Optional<Bookmark> findByUserLibraryIdAndPageNumber(Long userLibraryId, Integer pageNumber);

    void deleteByUserLibraryId(Long userLibraryId);

    long countByUserLibraryId(Long userLibraryId);
}
