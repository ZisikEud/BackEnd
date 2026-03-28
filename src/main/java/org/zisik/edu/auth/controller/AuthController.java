package org.zisik.edu.auth.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.zisik.edu.auth.request.Login;
import org.zisik.edu.auth.request.SignUp;
import org.zisik.edu.auth.service.AuthService;
import org.zisik.edu.config.AppConfig;
import org.zisik.edu.config.auth.PrincipalDetails;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@RestController
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final AuthenticationManager authenticationManager;
    private final AppConfig appConfig;

    @PostMapping("/auth/signup")
    public ResponseEntity<?> signup(@RequestBody @Valid SignUp signup) {
        authService.signup(signup);
        return ResponseEntity.ok().body(Map.of("message", "회원가입 성공"));
    }

    @PostMapping("/auth/login")
    public ResponseEntity<?> login(@RequestBody Login request, HttpServletRequest httpRequest) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getAccountId(),
                            request.getPassword()
                    )
            );

            // SecurityContext에 인증 정보 저장
            SecurityContextHolder.getContext().setAuthentication(authentication);

            // 세션에 SecurityContext 저장
            HttpSession session = httpRequest.getSession(true);
            session.setAttribute("SPRING_SECURITY_CONTEXT", SecurityContextHolder.getContext());

            // 사용자 정보 반환
            PrincipalDetails principal = (PrincipalDetails) authentication.getPrincipal();
            Map<String, Object> response = new HashMap<>();
            response.put("message", "로그인 성공");
            response.put("user", Map.of(
                    "id", principal.getAccount().getId(),
                    "accountId", principal.getAccount().getAccountId(),
                    "username", principal.getAccount().getUsername(),
                    "email", principal.getAccount().getEmail()
            ));

            return ResponseEntity.ok().body(response);

        } catch (AuthenticationException e) {
            return ResponseEntity.status(401).body(Map.of("message", "아이디 또는 비밀번호가 잘못되었습니다."));
        }
    }

    @GetMapping("/auth/me")
    public ResponseEntity<?> getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated() ||
                "anonymousUser".equals(authentication.getPrincipal())) {
            return ResponseEntity.status(401).body(Map.of("message", "로그인이 필요합니다."));
        }

        PrincipalDetails principal = (PrincipalDetails) authentication.getPrincipal();
        return ResponseEntity.ok().body(Map.of(
                "id", principal.getAccount().getId(),
                "accountId", principal.getAccount().getAccountId(),
                "username", principal.getAccount().getUsername(),
                "email", principal.getAccount().getEmail()
        ));
    }

    @PostMapping("/auth/logout")
    public ResponseEntity<?> logout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        SecurityContextHolder.clearContext();
        return ResponseEntity.ok().body(Map.of("message", "로그아웃 성공"));
    }
}
