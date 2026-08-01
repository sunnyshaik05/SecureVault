package com.sunny.securevault.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.sunny.securevault.entity.Credential;
import com.sunny.securevault.entity.CredentialShare;
import com.sunny.securevault.entity.User;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CredentialShareRepository extends JpaRepository<CredentialShare, Long> {

    // Prevent duplicate sharing
    Optional<CredentialShare> findByCredentialAndSharedWithUserAndActiveTrue(
            Credential credential, User sharedWithUser);
       
    Optional<CredentialShare> findByCredentialIdAndSharedWithUserIdAndActiveTrue(
        Long credentialId,
        Long userId);
    //get 
    List<CredentialShare> findBySharedWithUserIdAndActiveTrue(Long userId);

    // Get all active shares for a user
    List<CredentialShare> findBySharedWithUserAndActiveTrue(User sharedWithUser);

    // Find active share by id
    Optional<CredentialShare> findByIdAndActiveTrue(Long id);
        @Query("""
    SELECT cs
    FROM CredentialShare cs
    JOIN FETCH cs.credential c
    WHERE cs.sharedWithUser.id = :userId
    AND cs.active = true
    AND c.deleted = false
    """)
    List<CredentialShare> findActiveSharedCredentials(
            @Param("userId") Long userId);
}