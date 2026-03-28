package org.zisik.edu.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.zisik.edu.config.auth.oauth.PrincipalOauth2UserService;

import java.util.Arrays;
import java.util.List;

//구글 로그인이 완료된 뒤 후처리 필요 1.코드 받기(인증) 2. 액세스 토큰(권한)
// 3.사용자 프로필 정보 가져오기 4-1.그 정보를 토대로 회원가입 진행 가능
// 4-2. 구글에서 재공하는 정보 말고 우리 비즈니스에 맞는 정보를 추가 해줘야합니다.
@Configuration
@EnableWebSecurity //활성화 -> 스프링 시큐리티 필터가 스프링 필터 체인에 등록됨
public class SecurityConfig {
    @Autowired
    private PrincipalOauth2UserService principalOauth2UserService;

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration configuration) throws Exception {
        return configuration.getAuthenticationManager();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOriginPatterns(List.of("http://localhost:*"));  // 모든 localhost 포트 허용
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setExposedHeaders(List.of("Set-Cookie", "Authorization"));  // 쿠키 헤더 노출
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http.cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session
                        .sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED)
                )
                .authorizeHttpRequests(
                        authorizeRequests ->authorizeRequests
                                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()  // CORS preflight 허용
                                .requestMatchers("/api-test", "/login", "/loginForm", "/auth/**").permitAll()
                                .requestMatchers("/api/books/**").permitAll()  // 책 API 전체 허용
                                .requestMatchers("/api/library/**").permitAll()  // 서재 API 허용 (테스트용)
                                .requestMatchers("/api/flow/**").permitAll()  // 집중모드 API 허용 (테스트용)
                                .requestMatchers("/api/statistics/**").permitAll()  // 통계 API 허용 (테스트용)
                                .requestMatchers("/api/home/**").permitAll()  // 홈 API 허용 (테스트용)
                                .requestMatchers("/api/mailbox/**").permitAll()  // 우편함 API 허용 (테스트용)
                                .requestMatchers("/api/profile/**").permitAll()  // 프로필 API 허용 (테스트용)
                                .requestMatchers("/user/**").authenticated()
                                .requestMatchers("/manager/**").hasAnyRole("ADMIN", "MANAGER")
                                .requestMatchers("/admin/**").hasAnyRole("ADMIN")
                                .anyRequest().permitAll()
                ).formLogin(formLogin ->{
                    formLogin.loginPage("/login") // 웹 폼 로그인용
                            .usernameParameter("accountId") //요처하는 파라메터가 달라지면 여기서 설정
                            .loginProcessingUrl("/login")// /login 주소가 호출이 되면 시큘리티가 대신 로그인 진행
                            .defaultSuccessUrl("/");

                }).oauth2Login(oauth2Login ->{
                    oauth2Login.loginPage("/oauth2/authorization/google")//Tip. 코드X (엑세스 토큰 + 사용자 프로칠 정보 O)
                            .defaultSuccessUrl("/")
                            .failureUrl("/oauth2/authorization/google")
                            .userInfoEndpoint(userInfoEndpoint ->
                                    userInfoEndpoint.userService(principalOauth2UserService)
                            );
                }).logout(logout -> logout
                        .logoutUrl("/logout")
                        .logoutSuccessUrl("/loginForm")
                        .invalidateHttpSession(true)
                        .clearAuthentication(true)
                );


        return http.build();
    }

}
