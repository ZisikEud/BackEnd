package org.zisik.edu.book.repositroy;

import org.springframework.data.jpa.repository.JpaRepository;
import org.zisik.edu.book.domain.Book;

import java.util.Optional;

public interface BookRepository extends JpaRepository<Book, Long>, BookRepositoryCustom {
    // ISBN으로 첫 번째 책만 조회 (중복 ISBN 대비)
    Optional<Book> findFirstByIsbn(String isbn);
    Optional<Book> findFirstByAladinItemId(String aladinItemId);
}
