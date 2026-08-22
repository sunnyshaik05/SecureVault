package com.sunny.securevault.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;

    // =========================================================
    // CONSTRUCTOR
    // =========================================================

    public JwtAuthenticationFilter(
            JwtService jwtService,
            CustomUserDetailsService userDetailsService) {

        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
    }

    // =========================================================
    // JWT FILTER
    // =========================================================

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain)
            throws ServletException, IOException {

        String path = request.getServletPath();

        System.out.println("========================================");
        System.out.println("JWT FILTER");
        System.out.println(
                "REQUEST = "
                        + request.getMethod()
                        + " "
                        + path
        );

        // =====================================================
        // 1. CORS PREFLIGHT
        // =====================================================

        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {

            System.out.println(
                    "OPTIONS REQUEST - SKIPPING JWT"
            );

            filterChain.doFilter(request, response);
            return;
        }

        // =====================================================
        // 2. PUBLIC AUTH ENDPOINTS
        // =====================================================

        if (path.equals("/api/auth/login")
                || path.equals("/api/auth/register")
                || path.startsWith("/api/auth/mfa/")) {

            System.out.println(
                    "PUBLIC AUTH ENDPOINT - SKIPPING JWT"
            );

            filterChain.doFilter(request, response);
            return;
        }

        // =====================================================
        // 3. READ AUTHORIZATION HEADER
        // =====================================================

        String authHeader =
                request.getHeader("Authorization");

        System.out.println(
                "AUTH HEADER = " + authHeader
        );

        if (authHeader == null
                || !authHeader.startsWith("Bearer ")) {

            System.out.println(
                    "NO BEARER TOKEN"
            );

            filterChain.doFilter(request, response);
            return;
        }

        // =====================================================
        // 4. EXTRACT JWT
        // =====================================================

        String jwt =
                authHeader.substring(7);

        try {

            // =================================================
            // 5. EXTRACT EMAIL
            // =================================================

            String email =
                    jwtService.extractUsername(jwt);

            System.out.println(
                    "EXTRACTED EMAIL = " + email
            );

            if (email == null || email.isBlank()) {

                filterChain.doFilter(request, response);
                return;
            }

            // =================================================
            // 6. LOAD USER FROM DATABASE
            // =================================================

            UserDetails userDetails =
                    userDetailsService
                            .loadUserByUsername(email);

            // =================================================
            // 7. VALIDATE JWT
            // =================================================

            boolean valid =
                    jwtService.validateToken(
                            jwt,
                            userDetails.getUsername()
                    );

            System.out.println(
                    "JWT VALID = " + valid
            );

            if (!valid) {

                filterChain.doFilter(request, response);
                return;
            }

            // =================================================
            // 8. EXTRACT ROLE FROM JWT
            // =================================================

            String role =
                    jwtService.extractRole(jwt);

            System.out.println(
                    "JWT ROLE = " + role
            );

            if (role == null || role.isBlank()) {

                role = "USER";
            }

            role = role.toUpperCase();

            // =================================================
            // 9. CREATE SPRING SECURITY AUTHORITY
            // =================================================

            SimpleGrantedAuthority authority =
                    new SimpleGrantedAuthority(
                            "ROLE_" + role
                    );

            System.out.println(
                    "SPRING AUTHORITY = "
                            + authority.getAuthority()
            );

            // =================================================
            // 10. CREATE AUTHENTICATION
            // =================================================

            UsernamePasswordAuthenticationToken authToken =
                    new UsernamePasswordAuthenticationToken(
                            userDetails,
                            null,
                            Collections.singletonList(authority)
                    );

            authToken.setDetails(
                    new WebAuthenticationDetailsSource()
                            .buildDetails(request)
            );

            // =================================================
            // 11. SET SECURITY CONTEXT
            // =================================================

            SecurityContext context =
                    SecurityContextHolder
                            .createEmptyContext();

            context.setAuthentication(
                    authToken
            );

            SecurityContextHolder.setContext(
                    context
            );

            System.out.println(
                    "AUTHENTICATION SET = "
                            + email
                            + " | ROLE = "
                            + role
            );

        } catch (Exception e) {

            System.out.println(
                    "JWT ERROR = "
                            + e.getMessage()
            );

            e.printStackTrace();
        }

        // =====================================================
        // 12. FINAL AUTHENTICATION
        // =====================================================

        System.out.println(
                "FINAL AUTH = "
                        + SecurityContextHolder
                                .getContext()
                                .getAuthentication()
        );

        System.out.println(
                "========================================"
        );

        filterChain.doFilter(
                request,
                response
        );
    }
}