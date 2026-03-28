package org.zisik.edu.user.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.zisik.edu.config.auth.PrincipalDetails;
import org.zisik.edu.user.request.UpdateProfileRequest;
import org.zisik.edu.user.response.ProfileResponse;
import org.zisik.edu.user.service.ProfileService;

import java.util.Map;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;

    @GetMapping
    public ResponseEntity<?> getProfile(
            @AuthenticationPrincipal PrincipalDetails principal) {
        if (principal == null) {
            return ResponseEntity.status(401).body(Map.of("message", "로그인이 필요합니다."));
        }
        return ResponseEntity.ok(profileService.getProfile(principal.getAccount().getId()));
    }

    @PatchMapping
    public ResponseEntity<?> updateProfile(
            @AuthenticationPrincipal PrincipalDetails principal,
            @RequestBody UpdateProfileRequest request) {
        if (principal == null) {
            return ResponseEntity.status(401).body(Map.of("message", "로그인이 필요합니다."));
        }
        return ResponseEntity.ok(profileService.updateProfile(principal.getAccount().getId(), request));
    }
}
