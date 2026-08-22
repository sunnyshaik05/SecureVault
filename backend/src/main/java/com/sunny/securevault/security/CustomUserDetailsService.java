package com.sunny.securevault.security;

import com.sunny.securevault.entity.User;
import com.sunny.securevault.exception.UserNotFoundException;
import com.sunny.securevault.repository.UserRepository;

import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.stereotype.Service;

import java.util.Collections;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    // =========================================================
    // CONSTRUCTOR
    // =========================================================

    public CustomUserDetailsService(
            UserRepository userRepository) {

        this.userRepository = userRepository;
    }

    // =========================================================
    // LOAD USER BY EMAIL
    // =========================================================

    @Override
    public UserDetails loadUserByUsername(String email) {

        User user = userRepository
                .findByEmail(email)
                .orElseThrow(() ->
                        new UserNotFoundException(
                                "User not found: " + email
                        )
                );

        // =====================================================
        // ROLE
        // =====================================================

        String role = user.getRole();

        if (role == null || role.isBlank()) {
            role = "USER";
        }

        role = role.toUpperCase();

        // Spring Security hasRole("ADMIN")
        // expects ROLE_ADMIN
        String authority = "ROLE_" + role;

        // =====================================================
        // USER DETAILS
        // =====================================================

        return org.springframework.security.core.userdetails.User
                .withUsername(user.getEmail())
                .password(user.getPassword())
                .authorities(
                        new SimpleGrantedAuthority(authority)
                )
                .accountExpired(false)
                .accountLocked(false)
                .credentialsExpired(false)
                .disabled(false)
                .build();
    }
}