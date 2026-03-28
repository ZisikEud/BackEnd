package org.zisik.edu.library.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.zisik.edu.exception.LibraryBookNotFound;
import org.zisik.edu.library.domain.BookTag;
import org.zisik.edu.library.repository.BookTagRepository;
import org.zisik.edu.library.repository.UserLibraryRepository;
import org.zisik.edu.library.request.CreateTagRequest;
import org.zisik.edu.library.response.BookTagResponse;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TagService {

    private final BookTagRepository bookTagRepository;
    private final UserLibraryRepository userLibraryRepository;

    @Transactional
    public BookTagResponse addTag(Long accountId, Long userLibraryId, CreateTagRequest request) {
        userLibraryRepository.findById(userLibraryId)
                .filter(ul -> ul.getAccountId().equals(accountId))
                .orElseThrow(LibraryBookNotFound::new);

        // 이미 같은 태그가 있으면 기존 태그 반환
        return bookTagRepository.findByUserLibraryIdAndTagName(userLibraryId, request.getTagName())
                .map(BookTagResponse::from)
                .orElseGet(() -> {
                    BookTag tag = BookTag.builder()
                            .userLibraryId(userLibraryId)
                            .tagName(request.getTagName())
                            .tagColor(request.getTagColor())
                            .build();
                    bookTagRepository.save(tag);
                    return BookTagResponse.from(tag);
                });
    }

    public List<BookTagResponse> getTags(Long accountId, Long userLibraryId) {
        userLibraryRepository.findById(userLibraryId)
                .filter(ul -> ul.getAccountId().equals(accountId))
                .orElseThrow(LibraryBookNotFound::new);

        return bookTagRepository.findByUserLibraryId(userLibraryId)
                .stream()
                .map(BookTagResponse::from)
                .toList();
    }

    @Transactional
    public void removeTag(Long accountId, Long userLibraryId, Long tagId) {
        userLibraryRepository.findById(userLibraryId)
                .filter(ul -> ul.getAccountId().equals(accountId))
                .orElseThrow(LibraryBookNotFound::new);

        bookTagRepository.deleteById(tagId);
    }

    public List<String> getAllUserTags(Long accountId) {
        return bookTagRepository.findAllTagNamesByAccountId(accountId);
    }
}
