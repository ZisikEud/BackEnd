package org.zisik.edu.library.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.zisik.edu.library.domain.BookTag;

import java.util.List;
import java.util.Optional;

public interface BookTagRepository extends JpaRepository<BookTag, Long> {

    List<BookTag> findByUserLibraryId(Long userLibraryId);

    Optional<BookTag> findByUserLibraryIdAndTagName(Long userLibraryId, String tagName);

    boolean existsByUserLibraryIdAndTagName(Long userLibraryId, String tagName);

    void deleteByUserLibraryId(Long userLibraryId);

    @Query("SELECT DISTINCT bt.tagName FROM BookTag bt " +
           "WHERE bt.userLibraryId IN (SELECT ul.id FROM UserLibrary ul WHERE ul.accountId = :accountId)")
    List<String> findAllTagNamesByAccountId(@Param("accountId") Long accountId);
}
