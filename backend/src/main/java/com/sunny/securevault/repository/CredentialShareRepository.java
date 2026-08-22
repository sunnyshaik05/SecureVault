package com.sunny.securevault.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.sunny.securevault.entity.Credential;
import com.sunny.securevault.entity.CredentialShare;
import com.sunny.securevault.entity.User;

public interface CredentialShareRepository
        extends JpaRepository<CredentialShare, Long> {

    // =========================================================
    // CHECK EXISTING ACTIVE SHARE
    // =========================================================

    Optional<CredentialShare>
    findByCredentialAndSharedWithUserAndActiveTrue(
            Credential credential,
            User sharedWithUser);

    // =========================================================
    // FIND ACTIVE SHARE FOR RECEIVER
    // =========================================================

    Optional<CredentialShare>
    findByCredentialIdAndSharedWithUserIdAndActiveTrue(
            Long credentialId,
            Long userId);

    // =========================================================
    // COUNT OWNER SHARES
    // =========================================================

    long countByOwnerIdAndActiveTrue(Long ownerId);

    // =========================================================
    // RECEIVED SHARES
    // =========================================================

    List<CredentialShare>
    findBySharedWithUserIdAndActiveTrue(Long userId);

    List<CredentialShare>
    findBySharedWithUserAndActiveTrue(User sharedWithUser);

    // =========================================================
    // FIND ACTIVE SHARE BY ID
    // =========================================================

    Optional<CredentialShare>
    findByIdAndActiveTrue(Long id);

    // =========================================================
    // FIND SHARE BY ID + RECEIVER
    // =========================================================

    Optional<CredentialShare>
    findByIdAndSharedWithUserIdAndActiveTrue(
            Long shareId,
            Long userId);

    // =========================================================
    // RECEIVED SHARED CREDENTIALS
    // =========================================================

    @Query("""
        SELECT cs
        FROM CredentialShare cs
        JOIN FETCH cs.credential c
        JOIN FETCH cs.owner o
        JOIN FETCH cs.sharedWithUser u
        WHERE u.id = :userId
        AND cs.active = true
        AND c.deleted = false
    """)
    List<CredentialShare> findActiveSharedCredentials(
            @Param("userId") Long userId);

    // =========================================================
    // CREDENTIALS SHARED BY OWNER
    // =========================================================

    @Query("""
        SELECT cs
        FROM CredentialShare cs
        JOIN FETCH cs.credential c
        JOIN FETCH cs.owner o
        JOIN FETCH cs.sharedWithUser u
        WHERE o.id = :ownerId
        AND cs.active = true
        AND c.deleted = false
    """)
    List<CredentialShare> findByOwnerIdAndActiveTrue(
            @Param("ownerId") Long ownerId);
}