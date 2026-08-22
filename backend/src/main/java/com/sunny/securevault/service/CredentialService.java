package com.sunny.securevault.service;

import com.sunny.securevault.dto.CredentialRequest;
import com.sunny.securevault.dto.CredentialResponse;
import com.sunny.securevault.entity.AuditLog;
import com.sunny.securevault.entity.Category;
import com.sunny.securevault.entity.Credential;
import com.sunny.securevault.entity.CredentialShare;
import com.sunny.securevault.entity.PasswordHistory;
import com.sunny.securevault.entity.Permission;
import com.sunny.securevault.entity.User;
import com.sunny.securevault.exception.CredentialNotFoundException;
import com.sunny.securevault.exception.PasswordReuseException;
import com.sunny.securevault.exception.UnauthorizedShareException;
import com.sunny.securevault.repository.AuditLogRepository;
import com.sunny.securevault.repository.CredentialRepository;
import com.sunny.securevault.repository.CredentialShareRepository;
import com.sunny.securevault.repository.PasswordHistoryRepository;
import com.sunny.securevault.repository.UserRepository;
import com.sunny.securevault.specification.CredentialSpecification;
import com.sunny.securevault.util.AESUtil;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CredentialService {

    private static final Logger logger =
            LoggerFactory.getLogger(CredentialService.class);

    private final CredentialRepository credentialRepository;
    private final UserRepository userRepository;
    private final AuditLogRepository auditLogRepository;
    private final PasswordHistoryRepository passwordHistoryRepository;
    private final AESUtil aesUtil;
    private final CredentialShareRepository credentialShareRepository;

    public CredentialService(
            CredentialRepository credentialRepository,
            UserRepository userRepository,
            AuditLogRepository auditLogRepository,
            PasswordHistoryRepository passwordHistoryRepository,
            AESUtil aesUtil,
            CredentialShareRepository credentialShareRepository) {

        this.credentialRepository = credentialRepository;
        this.userRepository = userRepository;
        this.auditLogRepository = auditLogRepository;
        this.passwordHistoryRepository = passwordHistoryRepository;
        this.aesUtil = aesUtil;
        this.credentialShareRepository = credentialShareRepository;
    }

    // =========================================================
    // CREATE CREDENTIAL
    // =========================================================

    @Transactional
    public String createCredential(CredentialRequest request) {

        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> {
                    logger.warn(
                            "Create credential failed. User not found: {}",
                            request.getUserId()
                    );
                    return new RuntimeException("User not found");
                });

        Credential credential = new Credential();

        credential.setTitle(request.getTitle());
        credential.setUsername(request.getUsername());

        if (request.getPassword() == null ||
                request.getPassword().trim().isEmpty()) {

            throw new IllegalArgumentException("Password is required");
        }

        credential.setEncryptedPassword(
                aesUtil.encrypt(request.getPassword())
        );

        credential.setWebsiteUrl(request.getWebsiteUrl());
        credential.setNotes(request.getNotes());
        credential.setCategory(request.getCategory());
        credential.setUser(user);
        credential.setCreatedAt(LocalDateTime.now());
        credential.setUpdatedAt(LocalDateTime.now());

        // Default favorite = false
        credential.setFavorite(false);

        credentialRepository.save(credential);

        logger.info(
                "Credential created successfully. Credential ID: {}",
                credential.getId()
        );

        AuditLog auditLog = new AuditLog();

        auditLog.setAction("CREDENTIAL_CREATE");
        auditLog.setEntityType("Credential");
        auditLog.setEntityId(credential.getId());
        auditLog.setPerformedBy(user.getEmail());
        auditLog.setTimestamp(LocalDateTime.now());
        auditLog.setSuccess(true);

        auditLogRepository.save(auditLog);

        return "Credential Saved Successfully";
    }

    // =========================================================
    // UPDATE CREDENTIAL
    // =========================================================

    @Transactional
    @CacheEvict(value = "credentials", key = "#credentialId")
    public String updateCredential(
            Long credentialId,
            CredentialRequest request) {

        Credential credential = getAccessibleCredential(
                credentialId,
                request.getUserId(),
                true
        );

        credential.setTitle(request.getTitle());
        credential.setUsername(request.getUsername());
        credential.setWebsiteUrl(request.getWebsiteUrl());
        credential.setNotes(request.getNotes());
        credential.setCategory(request.getCategory());

        if (request.getPassword() != null &&
                !request.getPassword().trim().isEmpty()) {

            String currentPassword =
                    aesUtil.decrypt(
                            credential.getEncryptedPassword()
                    );

            if (!currentPassword.equals(request.getPassword())) {

                checkPasswordReuse(
                        credential,
                        request.getPassword()
                );

                savePasswordHistory(credential);

                credential.setEncryptedPassword(
                        aesUtil.encrypt(request.getPassword())
                );
            }
        }

        credential.setUpdatedAt(LocalDateTime.now());

        credentialRepository.save(credential);

        logger.info(
                "Credential updated successfully. Credential ID: {}",
                credential.getId()
        );

        AuditLog auditLog = new AuditLog();

        auditLog.setAction("CREDENTIAL_UPDATE");
        auditLog.setEntityType("Credential");
        auditLog.setEntityId(credential.getId());
        auditLog.setPerformedBy(
                credential.getUser().getEmail()
        );
        auditLog.setTimestamp(LocalDateTime.now());
        auditLog.setSuccess(true);

        auditLogRepository.save(auditLog);

        return "Credential Updated Successfully";
    }

    // =========================================================
    // DELETE CREDENTIAL - MOVE TO TRASH
    // =========================================================

    @Transactional
    @CacheEvict(value = "credentials", key = "#credentialId")
    public String deleteCredential(
            Long credentialId,
            Long userId) {

        Credential credential = credentialRepository
                .findByIdAndUserIdAndDeletedFalse(
                        credentialId,
                        userId
                )
                .orElseThrow(() ->
                        new CredentialNotFoundException(
                                "Credential not found or access denied"
                        )
                );

        credential.setDeleted(true);
        credential.setDeletedAt(LocalDateTime.now());

        credentialRepository.save(credential);

        logger.info(
                "Credential moved to trash. Credential ID: {}",
                credential.getId()
        );

        AuditLog auditLog = new AuditLog();

        auditLog.setAction("CREDENTIAL_DELETE");
        auditLog.setEntityType("Credential");
        auditLog.setEntityId(credential.getId());
        auditLog.setPerformedBy(
                credential.getUser().getEmail()
        );
        auditLog.setTimestamp(LocalDateTime.now());
        auditLog.setSuccess(true);

        auditLogRepository.save(auditLog);

        return "Credential Deleted Successfully";
    }

    // =========================================================
    // TOGGLE FAVORITE
    // =========================================================

    @Transactional
    @CacheEvict(value = "credentials", key = "#credentialId")
    public String toggleFavorite(
            Long credentialId,
            Long userId) {

        Credential credential = credentialRepository
                .findByIdAndUserIdAndDeletedFalse(
                        credentialId,
                        userId
                )
                .orElseThrow(() ->
                        new CredentialNotFoundException(
                                "Credential not found or access denied"
                        )
                );

        credential.setFavorite(
                !credential.isFavorite()
        );

        credential.setUpdatedAt(
                LocalDateTime.now()
        );

        credentialRepository.save(credential);

        logger.info(
                "Credential favorite status changed. Credential ID: {}, favorite: {}",
                credential.getId(),
                credential.isFavorite()
        );

        AuditLog auditLog = new AuditLog();

        auditLog.setAction(
                credential.isFavorite()
                        ? "CREDENTIAL_FAVORITE"
                        : "CREDENTIAL_UNFAVORITE"
        );

        auditLog.setEntityType("Credential");
        auditLog.setEntityId(credential.getId());
        auditLog.setPerformedBy(
                credential.getUser().getEmail()
        );
        auditLog.setTimestamp(LocalDateTime.now());
        auditLog.setSuccess(true);

        auditLogRepository.save(auditLog);

        return credential.isFavorite()
                ? "Credential added to favorites"
                : "Credential removed from favorites";
    }

    // =========================================================
    // PERMANENT DELETE
    // =========================================================

    @Transactional
    public String permanentDeleteCredential(
            Long credentialId,
            Long userId) {

        Credential credential = credentialRepository
                .findByIdAndUserIdAndDeletedTrue(
                        credentialId,
                        userId
                )
                .orElseThrow(() ->
                        new CredentialNotFoundException(
                                "Credential not found in Trash"
                        )
                );

        passwordHistoryRepository.deleteByCredential(
                credential
        );

        credentialRepository.delete(credential);

        logger.info(
                "Credential permanently deleted. Credential ID: {}",
                credential.getId()
        );

        return "Credential permanently deleted successfully";
    }

    // =========================================================
    // RESTORE CREDENTIAL
    // =========================================================

    @Transactional
    @CacheEvict(value = "credentials", key = "#credentialId")
    public String restoreCredential(
            Long credentialId,
            Long userId) {

        Credential credential = credentialRepository
                .findByIdAndUserIdAndDeletedTrue(
                        credentialId,
                        userId
                )
                .orElseThrow(() ->
                        new CredentialNotFoundException(
                                "Credential not found"
                        )
                );

        credential.setDeleted(false);
        credential.setDeletedAt(null);
        credential.setUpdatedAt(LocalDateTime.now());

        credentialRepository.save(credential);

        logger.info(
                "Credential restored successfully. Credential ID: {}",
                credential.getId()
        );

        return "Credential Restored Successfully";
    }

    // =========================================================
    // GET SINGLE CREDENTIAL
    // =========================================================

    public CredentialResponse getCredential(
            Long credentialId,
            Long userId) {

        Credential credential = getAccessibleCredential(
                credentialId,
                userId,
                false
        );

        return mapToResponse(
                credential,
                true
        );
    }

    // =========================================================
    // GET ALL CREDENTIALS
    // =========================================================

    public Page<CredentialResponse> getAllCredentials(
            Long userId,
            Category category,
            String title,
            String username,
            String website,
            Pageable pageable) {

        Specification<Credential> specification =
                CredentialSpecification.filterCredentials(
                        userId,
                        category,
                        title,
                        username,
                        website
                );

        Page<Credential> credentials =
                credentialRepository.findAll(
                        specification,
                        pageable
                );

        return credentials.map(
                credential ->
                        mapToResponse(
                                credential,
                                false
                        )
        );
    }

    // =========================================================
    // SEARCH CREDENTIALS
    // =========================================================

    public List<CredentialResponse> searchCredentials(
            Long userId,
            String keyword) {

        List<Credential> credentials =
                credentialRepository.searchCredentials(
                        userId,
                        keyword
                );

        return credentials.stream()
                .map(credential ->
                        mapToResponse(
                                credential,
                                false
                        )
                )
                .collect(Collectors.toList());
    }

    // =========================================================
    // GET CREDENTIALS BY CATEGORY
    // =========================================================

    public List<CredentialResponse> getCredentialsByCategory(
            Long userId,
            Category category) {

        List<Credential> credentials =
                credentialRepository
                        .findByUserIdAndCategoryAndDeletedFalse(
                                userId,
                                category
                        );

        return credentials.stream()
                .map(credential ->
                        mapToResponse(
                                credential,
                                false
                        )
                )
                .collect(Collectors.toList());
    }

    // =========================================================
    // GET TRASH CREDENTIALS
    // =========================================================

    public List<CredentialResponse> getTrashCredentials(
            Long userId) {

        return credentialRepository
                .findByUserIdAndDeletedTrue(userId)
                .stream()
                .map(credential ->
                        mapToResponse(
                                credential,
                                false
                        )
                )
                .collect(Collectors.toList());
    }

    // =========================================================
    // ENTITY -> RESPONSE
    // =========================================================

    private CredentialResponse mapToResponse(
            Credential credential,
            boolean includePassword) {

        CredentialResponse response =
                new CredentialResponse();

        response.setId(
                credential.getId()
        );

        response.setTitle(
                credential.getTitle()
        );

        response.setUsername(
                credential.getUsername()
        );

        response.setWebsiteUrl(
                credential.getWebsiteUrl()
        );

        response.setNotes(
                credential.getNotes()
        );

        response.setCategory(
                credential.getCategory()
        );

        response.setCreatedAt(
                credential.getCreatedAt()
        );

        response.setUpdatedAt(
                credential.getUpdatedAt()
        );

        // IMPORTANT: send favorite status to frontend
        response.setFavorite(
                credential.isFavorite()
        );

        String encryptedPassword =
                credential.getEncryptedPassword();

        if (encryptedPassword != null &&
                !encryptedPassword.isEmpty()) {

            if (includePassword) {

                try {

                    String password =
                            aesUtil.decrypt(
                                    encryptedPassword
                            );

                    response.setPassword(
                            password
                    );

                    response.setMaskedPassword(
                            "••••••••••••"
                    );

                } catch (Exception e) {

                    logger.error(
                            "Failed to decrypt credential password. Credential ID: {}",
                            credential.getId(),
                            e
                    );

                    response.setMaskedPassword(
                            "••••••••••••"
                    );
                }

            } else {

                response.setMaskedPassword(
                        "••••••••••••"
                );
            }

        } else {

            response.setMaskedPassword(
                    "••••••••••••"
            );
        }

        return response;
    }

    // =========================================================
    // SAVE PASSWORD HISTORY
    // =========================================================

    private void savePasswordHistory(
            Credential credential) {

        PasswordHistory latest =
                passwordHistoryRepository
                        .findTopByCredentialOrderByVersionDesc(
                                credential
                        );

        int version =
                latest == null
                        ? 1
                        : latest.getVersion() + 1;

        PasswordHistory history =
                new PasswordHistory();

        history.setCredential(
                credential
        );

        history.setEncryptedPassword(
                credential.getEncryptedPassword()
        );

        history.setVersion(
                version
        );

        history.setCreatedAt(
                LocalDateTime.now()
        );

        passwordHistoryRepository.save(
                history
        );
    }

    // =========================================================
    // CHECK PASSWORD REUSE
    // =========================================================

    private void checkPasswordReuse(
            Credential credential,
            String newPassword) {

        List<PasswordHistory> history =
                passwordHistoryRepository
                        .findTop5ByCredentialOrderByVersionDesc(
                                credential
                        );

        for (PasswordHistory passwordHistory : history) {

            String oldPassword =
                    aesUtil.decrypt(
                            passwordHistory.getEncryptedPassword()
                    );

            if (oldPassword.equals(newPassword)) {

                throw new PasswordReuseException(
                        "You cannot reuse your last 5 passwords."
                );
            }
        }
    }

    // =========================================================
    // GET ACCESSIBLE CREDENTIAL
    // =========================================================

    private Credential getAccessibleCredential(
            Long credentialId,
            Long userId,
            boolean requireEdit) {

        Credential credential =
                credentialRepository.findById(
                        credentialId
                )
                .orElseThrow(() ->
                        new CredentialNotFoundException(
                                "Credential not found"
                        )
                );

        if (credential.isDeleted()) {

            throw new CredentialNotFoundException(
                    "Credential not found"
            );
        }

        // Owner
        if (credential.getUser().getId().equals(userId)) {
            return credential;
        }

        // Shared credential
        CredentialShare share =
                credentialShareRepository
                        .findByCredentialIdAndSharedWithUserIdAndActiveTrue(
                                credentialId,
                                userId
                        )
                        .orElseThrow(() ->
                                new UnauthorizedShareException(
                                        "Access denied"
                                )
                        );

        // EDIT permission check
        if (requireEdit &&
                share.getPermission() != Permission.EDIT) {

            throw new UnauthorizedShareException(
                    "You have READ permission only"
            );
        }

        return credential;
    }
}