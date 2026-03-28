package org.zisik.edu.library.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.zisik.edu.config.auth.PrincipalDetails;
import org.zisik.edu.library.request.CreateTagRequest;
import org.zisik.edu.library.response.BookDetailResponse;
import org.zisik.edu.library.response.BookTagResponse;
import org.zisik.edu.library.service.BookDetailService;
import org.zisik.edu.library.service.TagService;

import java.util.List;

@RestController
@RequestMapping("/api/library/books")
@RequiredArgsConstructor
public class BookDetailController {

    private final BookDetailService bookDetailService;
    private final TagService tagService;

    @GetMapping("/{id}/detail")
    public BookDetailResponse getBookDetail(
            @AuthenticationPrincipal PrincipalDetails principal,
            @PathVariable Long id) {
        return bookDetailService.getBookDetail(principal.getAccount().getId(), id);
    }

    // ==================== Tag Endpoints ====================

    @GetMapping("/{id}/tags")
    public List<BookTagResponse> getTags(
            @AuthenticationPrincipal PrincipalDetails principal,
            @PathVariable Long id) {
        return tagService.getTags(principal.getAccount().getId(), id);
    }

    @PostMapping("/{id}/tags")
    @ResponseStatus(HttpStatus.CREATED)
    public BookTagResponse addTag(
            @AuthenticationPrincipal PrincipalDetails principal,
            @PathVariable Long id,
            @Valid @RequestBody CreateTagRequest request) {
        return tagService.addTag(principal.getAccount().getId(), id, request);
    }

    @DeleteMapping("/{id}/tags/{tagId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeTag(
            @AuthenticationPrincipal PrincipalDetails principal,
            @PathVariable Long id,
            @PathVariable Long tagId) {
        tagService.removeTag(principal.getAccount().getId(), id, tagId);
    }

    @GetMapping("/tags/all")
    public List<String> getAllUserTags(
            @AuthenticationPrincipal PrincipalDetails principal) {
        return tagService.getAllUserTags(principal.getAccount().getId());
    }
}
