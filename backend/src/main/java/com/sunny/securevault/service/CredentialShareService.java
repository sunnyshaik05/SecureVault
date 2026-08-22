package com.sunny.securevault.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sunny.securevault.dto.CredentialResponse;
import com.sunny.securevault.dto.ShareRequest;
import com.sunny.securevault.dto.SharedCredentialResponse;
import com.sunny.securevault.dto.UpdatePermissionRequest;
import com.sunny.securevault.entity.AuditLog;
import com.sunny.securevault.entity.Credential;
import com.sunny.securevault.entity.CredentialShare;
import com.sunny.securevault.entity.Permission;
import com.sunny.securevault.entity.User;
import com.sunny.securevault.exception.CredentialNotFoundException;
import com.sunny.securevault.exception.DuplicateShareException;
import com.sunny.securevault.exception.ShareNotAllowedException;
import com.sunny.securevault.exception.ShareNotFoundException;
import com.sunny.securevault.exception.UnauthorizedShareException;
import com.sunny.securevault.exception.UserNotFoundException;
import com.sunny.securevault.repository.AuditLogRepository;
import com.sunny.securevault.repository.CredentialRepository;
import com.sunny.securevault.repository.CredentialShareRepository;
import com.sunny.securevault.repository.PasswordHistoryRepository;
import com.sunny.securevault.repository.UserRepository;
import com.sunny.securevault.util.AESUtil;

@Service
public class CredentialShareService {

    private static final Logger logger =
            LoggerFactory.getLogger(CredentialShareService.class);

    private final CredentialShareRepository credentialShareRepository;
    private final CredentialRepository credentialRepository;
    private final UserRepository userRepository;
    private final AuditLogRepository auditLogRepository;
    private final AESUtil aesUtil;
    private final PasswordHistoryRepository passwordHistoryRepository;
    

 public CredentialShareService(
        CredentialShareRepository credentialShareRepository,
        CredentialRepository credentialRepository,
        UserRepository userRepository,
        AuditLogRepository auditLogRepository,
        AESUtil aesUtil,
PasswordHistoryRepository passwordHistoryRepository) {

    this.credentialShareRepository = credentialShareRepository;
    this.credentialRepository = credentialRepository;
    this.userRepository = userRepository;
    this.auditLogRepository = auditLogRepository;
    this.aesUtil = aesUtil;
    this.passwordHistoryRepository = passwordHistoryRepository;
}

    // =========================================================
    // SHARE CREDENTIAL
    // =========================================================

    @Transactional
    public String shareCredential(
            Long ownerId,
            ShareRequest request) {

        Credential credential = credentialRepository
                .findById(request.getCredentialId())
                .orElseThrow(() ->
                        new CredentialNotFoundException(
                                "Credential not found"));

        if (credential.isDeleted()) {
            throw new ShareNotAllowedException(
                    "Deleted credentials cannot be shared");
        }

        if (!credential.getUser().getId().equals(ownerId)) {
            throw new UnauthorizedShareException(
                    "Only owner can share credentials");
        }

        User sharedUser = userRepository
                .findByEmail(request.getSharedWithEmail())
                .orElseThrow(() ->
                        new UserNotFoundException(
                                "User not found"));

        if (sharedUser.getId().equals(ownerId)) {
            throw new ShareNotAllowedException(
                    "You cannot share a credential with yourself");
        }

        if (credentialShareRepository
                .findByCredentialAndSharedWithUserAndActiveTrue(
                        credential,
                        sharedUser)
                .isPresent()) {

            throw new DuplicateShareException(
                    "Credential already shared with this user");
        }

        CredentialShare share = new CredentialShare();

        share.setCredential(credential);
        share.setOwner(credential.getUser());
        share.setSharedWithUser(sharedUser);
        share.setPermission(request.getPermission());
        share.setSharedAt(LocalDateTime.now());
        share.setActive(true);

        credentialShareRepository.save(share);

        logger.info(
                "Credential shared successfully. Credential ID: {}",
                credential.getId());

        AuditLog auditLog = new AuditLog();

        auditLog.setAction("CREDENTIAL_SHARE");
        auditLog.setEntityType("Credential");
        auditLog.setEntityId(credential.getId());
        auditLog.setPerformedBy(
                credential.getUser().getEmail());
        auditLog.setTimestamp(LocalDateTime.now());
        auditLog.setSuccess(true);

        auditLogRepository.save(auditLog);

        return "Credential shared successfully";
    }

    // =========================================================
    // GET RECEIVED SHARED CREDENTIALS
    // =========================================================

    public List<SharedCredentialResponse> getReceivedCredentials(
            Long userId) {

        logger.info(
                "GET RECEIVED CREDENTIALS - userId={}",
                userId);

        List<CredentialShare> shares =
                credentialShareRepository
                        .findActiveSharedCredentials(userId);

        logger.info(
                "RECEIVED SHARES COUNT = {}",
                shares.size());

        return shares.stream()
                .map(this::mapSharedCredential)
                .collect(Collectors.toList());
    }

    // =========================================================
    // GET CREDENTIALS SHARED BY OWNER
    // =========================================================

    public List<SharedCredentialResponse> getSharedByOwner(
            Long ownerId) {

        logger.info(
                "GET SHARED BY OWNER - ownerId={}",
                ownerId);

        List<CredentialShare> shares =
                credentialShareRepository
                        .findByOwnerIdAndActiveTrue(ownerId);

        logger.info(
                "OWNER SHARES COUNT = {}",
                shares.size());

        return shares.stream()
                .map(this::mapSharedCredential)
                .collect(Collectors.toList());
    }

    // =========================================================
    // MAP SHARED CREDENTIAL
    // =========================================================

    private SharedCredentialResponse mapSharedCredential(
            CredentialShare share) {

        Credential credential = share.getCredential();

        SharedCredentialResponse response =
                new SharedCredentialResponse();

        response.setShareId(share.getId());

        response.setCredentialId(
                credential.getId());

        response.setCredentialTitle(
                credential.getTitle());

        response.setUsername(
                credential.getUsername());

        response.setSharedWithEmail(
                share.getSharedWithUser().getEmail());

        response.setOwnerEmail(
                share.getOwner().getEmail());

        response.setPermission(
                share.getPermission());

        response.setSharedAt(
                share.getSharedAt());

        response.setExpiresAt(
                share.getExpiresAt());

        response.setActive(
                share.isActive());

        return response;
    }

    // =========================================================
    // UPDATE PERMISSION
    // =========================================================

    @Transactional
    public String updatePermission(
            Long shareId,
            Long ownerId,
            UpdatePermissionRequest request) {

        logger.info(
                "UPDATE PERMISSION - shareId={}, ownerId={}",
                shareId,
                ownerId);

        CredentialShare share =
                credentialShareRepository
                        .findByIdAndActiveTrue(shareId)
                        .orElseThrow(() ->
                                new ShareNotFoundException(
                                        "Share not found"));

        if (!share.getOwner().getId().equals(ownerId)) {
            throw new UnauthorizedShareException(
                    "Only owner can update permission");
        }

        share.setPermission(
                request.getPermission());

        credentialShareRepository.save(share);

        AuditLog auditLog = new AuditLog();

        auditLog.setAction("PERMISSION_CHANGE");
        auditLog.setEntityType("CredentialShare");
        auditLog.setEntityId(share.getId());
        auditLog.setPerformedBy(
                share.getOwner().getEmail());
        auditLog.setTimestamp(LocalDateTime.now());
        auditLog.setSuccess(true);

        auditLogRepository.save(auditLog);

        logger.info(
                "Share permission updated. Share ID: {}",
                share.getId());

        return "Permission updated successfully";
    }

    // =========================================================
    // REVOKE SHARE
    // =========================================================

    @Transactional
    public String revokeShare(
            Long shareId,
            Long ownerId) {

        logger.info(
                "REVOKE SHARE - shareId={}, ownerId={}",
                shareId,
                ownerId);

        CredentialShare share =
                credentialShareRepository
                        .findByIdAndActiveTrue(shareId)
                        .orElseThrow(() ->
                                new ShareNotFoundException(
                                        "Share not found"));

        if (!share.getOwner().getId().equals(ownerId)) {
            throw new UnauthorizedShareException(
                    "Only owner can revoke sharing");
        }

        share.setActive(false);

        credentialShareRepository.save(share);

        AuditLog auditLog = new AuditLog();

        auditLog.setAction("SHARE_REVOKE");
        auditLog.setEntityType("CredentialShare");
        auditLog.setEntityId(share.getId());
        auditLog.setPerformedBy(
                share.getOwner().getEmail());
        auditLog.setTimestamp(LocalDateTime.now());
        auditLog.setSuccess(true);

        auditLogRepository.save(auditLog);

        logger.info(
                "Credential sharing revoked. Share ID: {}",
                share.getId());

        return "Share revoked successfully";
    }

    // =========================================================
    // READ SHARED CREDENTIAL
    // =========================================================

    @Transactional(readOnly = true)
    public CredentialResponse readSharedCredential(
            Long shareId,
            Long userId) {

        logger.info("========================================");
        logger.info("READ SHARED CREDENTIAL SERVICE");
        logger.info("SHARE ID = {}", shareId);
        logger.info("USER ID = {}", userId);
        logger.info("========================================");

        CredentialShare share;

        try {

            share =
                    credentialShareRepository
                            .findByIdAndSharedWithUserIdAndActiveTrue(
                                    shareId,
                                    userId)
                            .orElseThrow(() -> {

                                logger.error(
                                        "SHARE NOT FOUND: shareId={}, userId={}",
                                        shareId,
                                        userId);

                                return new ShareNotFoundException(
                                        "Shared credential not found");
                            });

        } catch (Exception e) {

            logger.error(
                    "ERROR FINDING SHARE: shareId={}, userId={}",
                    shareId,
                    userId,
                    e);

            throw e;
        }

        logger.info(
                "========================================");
        logger.info(
                "SHARE FOUND SUCCESSFULLY");
        logger.info(
                "Share ID = {}",
                share.getId());

        logger.info(
                "Owner ID = {}",
                share.getOwner().getId());

        logger.info(
                "Shared With User ID = {}",
                share.getSharedWithUser().getId());

        logger.info(
                "Active = {}",
                share.isActive());

        logger.info(
                "Permission = {}",
                share.getPermission());

        logger.info(
                "========================================");

        Credential credential;

        try {

            credential = share.getCredential();

            logger.info(
                    "CREDENTIAL FOUND");
            logger.info(
                    "Credential ID = {}",
                    credential.getId());

            logger.info(
                    "Credential Title = {}",
                    credential.getTitle());

        } catch (Exception e) {

            logger.error(
                    "ERROR LOADING CREDENTIAL FOR SHARE {}",
                    shareId,
                    e);

            throw e;
        }

        // =====================================================
        // CHECK DELETED
        // =====================================================

        if (credential.isDeleted()) {

            logger.error(
                    "CREDENTIAL DELETED: credentialId={}",
                    credential.getId());

            throw new ShareNotAllowedException(
                    "Credential has been deleted");
        }

        // =====================================================
        // CHECK EXPIRATION
        // =====================================================

        if (share.getExpiresAt() != null &&
                share.getExpiresAt()
                        .isBefore(LocalDateTime.now())) {

            logger.error(
                    "SHARE EXPIRED: shareId={}, expiresAt={}",
                    shareId,
                    share.getExpiresAt());

            throw new ShareNotAllowedException(
                    "Shared credential has expired");
        }

        // =====================================================
        // CHECK PERMISSION
        // =====================================================

        logger.info(
                "CHECKING PERMISSION = {}",
                share.getPermission());

        if (share.getPermission() != Permission.READ &&
                share.getPermission() != Permission.EDIT) {

            logger.error(
                    "INVALID PERMISSION: shareId={}, permission={}",
                    shareId,
                    share.getPermission());

            throw new ShareNotAllowedException(
                    "You do not have permission to read this credential");
        }

        // =====================================================
        // BUILD RESPONSE
        // =====================================================

        CredentialResponse response =
                new CredentialResponse();

        response.setId(
                credential.getId());

        response.setTitle(
                credential.getTitle());

        response.setUsername(
                credential.getUsername());

        // Never expose encrypted/plain password
        String encryptedPassword =
        credential.getEncryptedPassword();

if (encryptedPassword != null &&
        !encryptedPassword.isEmpty()) {

    try {

        String password =
                aesUtil.decrypt(encryptedPassword);

        response.setPassword(password);

        response.setMaskedPassword(
                "••••••••••••");

    } catch (Exception e) {

        logger.error(
                "Failed to decrypt shared credential password. Credential ID: {}",
                credential.getId(),
                e
        );

        response.setPassword(null);

        response.setMaskedPassword(
                "••••••••••••");
    }

} else {

    response.setPassword(null);

    response.setMaskedPassword(
            "••••••••••••");
}

        response.setWebsiteUrl(
                credential.getWebsiteUrl());

        response.setNotes(
                credential.getNotes());

        response.setCategory(
                credential.getCategory());

        response.setFavorite(
                credential.isFavorite());

        response.setCreatedAt(
                credential.getCreatedAt());

        response.setUpdatedAt(
                credential.getUpdatedAt());

        logger.info("========================================");
        logger.info(
                "READ SUCCESS");
        logger.info(
                "Share ID = {}",
                shareId);
        logger.info(
                "User ID = {}",
                userId);
        logger.info(
                "Credential ID = {}",
                credential.getId());
        logger.info("========================================");

        return response;
    }

    // =========================================================
    // UPDATE SHARED CREDENTIAL
    // =========================================================

    @Transactional
    public String updateSharedCredential(
            Long shareId,
            Long userId,
            CredentialResponse request) {

        logger.info("========================================");
        logger.info("UPDATE SHARED CREDENTIAL");
        logger.info("Share ID = {}", shareId);
        logger.info("User ID = {}", userId);
        logger.info("========================================");

        CredentialShare share =
                credentialShareRepository
                        .findByIdAndSharedWithUserIdAndActiveTrue(
                                shareId,
                                userId)
                        .orElseThrow(() -> {

                            logger.error(
                                    "SHARED CREDENTIAL NOT FOUND: shareId={}, userId={}",
                                    shareId,
                                    userId);

                            return new ShareNotFoundException(
                                    "Shared credential not found");
                        });

        logger.info(
                "SHARE FOUND - permission={}",
                share.getPermission());

        // =====================================================
        // CHECK EXPIRATION
        // =====================================================

        if (share.getExpiresAt() != null &&
                share.getExpiresAt()
                        .isBefore(LocalDateTime.now())) {

            throw new ShareNotAllowedException(
                    "Shared credential has expired");
        }

        // =====================================================
        // CHECK EDIT PERMISSION
        // =====================================================

        if (share.getPermission() != Permission.EDIT) {

            logger.error(
                    "EDIT DENIED - permission={}",
                    share.getPermission());

            throw new ShareNotAllowedException(
                    "You have read-only access to this credential");
        }

        Credential credential =
                share.getCredential();

        // =====================================================
        // CHECK DELETED
        // =====================================================

        if (credential.isDeleted()) {

            throw new ShareNotAllowedException(
                    "Deleted credentials cannot be edited");
        }

        // =====================================================
        // UPDATE FIELDS
        // =====================================================
credential.setTitle(
        request.getTitle());

credential.setUsername(
        request.getUsername());

credential.setWebsiteUrl(
        request.getWebsiteUrl());

credential.setNotes(
        request.getNotes());


// =====================================================
// UPDATE PASSWORD
// =====================================================

if (request.getPassword() != null &&
        !request.getPassword().trim().isEmpty()) {

    credential.setEncryptedPassword(
            aesUtil.encrypt(
                    request.getPassword()
            )
    );
}

credential.setUpdatedAt(
        LocalDateTime.now()
);

credentialRepository.save(credential);

        // =====================================================
        // AUDIT LOG
        // =====================================================

        AuditLog auditLog = new AuditLog();

        auditLog.setAction(
                "SHARED_CREDENTIAL_UPDATE");

        auditLog.setEntityType(
                "Credential");

        auditLog.setEntityId(
                credential.getId());

        auditLog.setPerformedBy(
                share.getSharedWithUser().getEmail());

        auditLog.setTimestamp(
                LocalDateTime.now());

        auditLog.setSuccess(true);

        auditLogRepository.save(auditLog);

        logger.info(
                "SHARED CREDENTIAL UPDATED SUCCESSFULLY");
        logger.info(
                "Share ID = {}",
                shareId);
        logger.info(
                "Credential ID = {}",
                credential.getId());

        return "Shared credential updated successfully";
    }
}