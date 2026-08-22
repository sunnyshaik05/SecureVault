package com.sunny.securevault.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.sunny.securevault.entity.Category;
import com.sunny.securevault.entity.Credential;

@Repository
public interface CredentialRepository extends JpaRepository<Credential, Long>,
        JpaSpecificationExecutor<Credential> {

    // Active credential by id
    Optional<Credential> findByIdAndUserIdAndDeletedFalse(
            Long credentialId,
            Long userId
    );

    // Deleted credential by id (Restore)
    Optional<Credential> findByIdAndUserIdAndDeletedTrue(
            Long credentialId,
            Long userId
    );

    // Active credentials with pagination
    @EntityGraph(attributePaths = {"user"})
    Page<Credential> findByUserIdAndDeletedFalse(
            Long userId,
            Pageable pageable
    );

    // Active credentials by category
    List<Credential> findByUserIdAndCategoryAndDeletedFalse(
            Long userId,
            Category category
    );

    // Find credential by id and user
    Optional<Credential> findByIdAndUserId(
            Long credentialId,
            Long userId
    );

    // Trash
    List<Credential> findByUserIdAndDeletedTrue(
            Long userId
    );

    // Count active credentials
    long countByUserIdAndDeletedFalse(
            Long userId
    );

    // All active credentials
    List<Credential> findByUserIdAndDeletedFalse(
            Long userId
    );

    // =========================================================
    // FAVORITES
    // =========================================================

    List<Credential> findByUserIdAndFavoriteTrueAndDeletedFalse(
            Long userId
    );

    // =========================================================
    // SEARCH
    // =========================================================

    @Query("""
        SELECT c FROM Credential c
        WHERE c.user.id = :userId
        AND c.deleted = false
        AND (
            LOWER(c.title) LIKE LOWER(CONCAT('%', :keyword, '%'))
            OR LOWER(c.username) LIKE LOWER(CONCAT('%', :keyword, '%'))
            OR LOWER(c.websiteUrl) LIKE LOWER(CONCAT('%', :keyword, '%'))
        )
        """)
    List<Credential> searchCredentials(
            @Param("userId") Long userId,
            @Param("keyword") String keyword
    );
}

