package com.sunny.securevault.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.sunny.securevault.entity.User;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // =========================================================
    // FIND USER BY EMAIL
    // =========================================================

    Optional<User> findByEmail(String email);

    // =========================================================
    // CHECK EMAIL EXISTS
    // =========================================================

    boolean existsByEmail(String email);

    // =========================================================
    // ADMIN DASHBOARD
    // =========================================================

    long countByRole(String role);

    long countByMfaEnabledTrue();

    long countByMfaEnabledFalse();

    // =========================================================
    // ADMIN USER SEARCH
    // =========================================================

    List<User> findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(
            String name,
            String email
    );
}