package com.sunny.securevault.service;

import com.sunny.securevault.util.AESUtil;
import java.util.List;
import java.util.stream.Collectors;
import java.time.LocalDateTime;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.CacheEvict;

import com.sunny.securevault.dto.CredentialRequest;
import com.sunny.securevault.dto.CredentialResponse;
import com.sunny.securevault.entity.Credential;
import com.sunny.securevault.entity.User;
import com.sunny.securevault.entity.AuditLog;
import com.sunny.securevault.entity.Category;
import com.sunny.securevault.entity.PasswordHistory;
import com.sunny.securevault.repository.AuditLogRepository;
import com.sunny.securevault.repository.CredentialRepository;
import com.sunny.securevault.repository.UserRepository;
import com.sunny.securevault.repository.PasswordHistoryRepository;
import com.sunny.securevault.exception.CredentialNotFoundException;
import com.sunny.securevault.exception.PasswordReuseException;
import com.sunny.securevault.exception.UnauthorizedShareException;
import com.sunny.securevault.specification.CredentialSpecification;
import com.sunny.securevault.entity.CredentialShare;
import com.sunny.securevault.entity.Permission;
import com.sunny.securevault.repository.CredentialShareRepository;


@Service
public class CredentialService {

        private static final Logger logger =
        LoggerFactory.getLogger(CredentialService.class);
    @Autowired
    private CredentialRepository credentialRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
private AuditLogRepository auditLogRepository;
     @Autowired
        private PasswordHistoryRepository passwordHistoryRepository;

    @Autowired
    private AESUtil aesUtil;

   @Autowired
   private CredentialShareRepository credentialShareRepository;


    // Create Credential
    @Transactional
    public String createCredential(CredentialRequest request) {

       User user = userRepository.findById(request.getUserId())
        .orElseThrow(() -> {
            logger.warn("Create credential failed. User not found: {}", request.getUserId());
            return new RuntimeException("User not found");
        });

        Credential credential = new Credential();

        credential.setTitle(request.getTitle());
        credential.setUsername(request.getUsername());

        // AES Encryption
        String encryptedPassword = aesUtil.encrypt(request.getPassword());

        credential.setEncryptedPassword(encryptedPassword);

        credential.setWebsiteUrl(request.getWebsiteUrl());
        credential.setNotes(request.getNotes());
        credential.setCategory(request.getCategory());

        credential.setUser(user);

        credential.setCreatedAt(LocalDateTime.now());
        credential.setUpdatedAt(LocalDateTime.now());

        credentialRepository.save(credential);
        logger.info("Credential created successfully. Credential ID: {}", credential.getId());
        AuditLog auditLog = new AuditLog();

        auditLog.setAction("CREATE");
        auditLog.setEntityType("Credential");
        auditLog.setEntityId(credential.getId());
        auditLog.setPerformedBy(user.getEmail());
        auditLog.setTimestamp(LocalDateTime.now());

        auditLogRepository.save(auditLog);

        return "Credential Saved Successfully";
    }



    // Update Credential
    @Transactional
    @CacheEvict(value = "credentials", key = "#credentialId")
    public String updateCredential(Long credentialId, CredentialRequest request) {

        Credential credential =
        getAccessibleCredential(credentialId, request.getUserId(), true);

        credential.setTitle(request.getTitle());
        credential.setUsername(request.getUsername());


     if (!aesUtil.decrypt(credential.getEncryptedPassword())
        .equals(request.getPassword())) {

    checkPasswordReuse(credential, request.getPassword());

    String oldEncryptedPassword = credential.getEncryptedPassword();

    savePasswordHistory(credential);

    credential.setEncryptedPassword(
            aesUtil.encrypt(request.getPassword())
    );
}


        credential.setWebsiteUrl(request.getWebsiteUrl());
        credential.setNotes(request.getNotes());
        credential.setCategory(request.getCategory());

        credential.setUpdatedAt(LocalDateTime.now());

        credentialRepository.save(credential);
        logger.info("Credential updated successfully. Credential ID: {}", credential.getId());
        AuditLog auditLog = new AuditLog();

        auditLog.setAction("UPDATE");
        auditLog.setEntityType("Credential");
        auditLog.setEntityId(credential.getId());
        auditLog.setPerformedBy(credential.getUser().getEmail());
        auditLog.setTimestamp(LocalDateTime.now());

        auditLogRepository.save(auditLog);
//        throw new RuntimeException("Audit Log Save Failed");


        return "Credential Updated Successfully";
    }



    // Delete Credential
    @Transactional
    @CacheEvict(value = "credentials", key = "#credentialId")
    public String deleteCredential(Long credentialId, Long userId) {

        Credential credential = credentialRepository
                .findByIdAndUserIdAndDeletedFalse(credentialId, userId)
                .orElseThrow(() ->
                        new CredentialNotFoundException("Credential not found or access denied"));

        credential.setDeleted(true);
        credential.setDeletedAt(LocalDateTime.now());
        credentialRepository.save(credential);
        logger.info("Credential moved to trash. Credential ID: {}", credential.getId());
        AuditLog auditLog = new AuditLog();

        auditLog.setAction("DELETE");
        auditLog.setEntityType("Credential");
        auditLog.setEntityId(credential.getId());
        auditLog.setPerformedBy(credential.getUser().getEmail());
        auditLog.setTimestamp(LocalDateTime.now());

        auditLogRepository.save(auditLog);

        return "Credential Deleted Successfully";
    }
//permanent delete
 @Transactional
public String permanentDeleteCredential(Long credentialId, Long userId) {

    Credential credential = credentialRepository
            .findByIdAndUserIdAndDeletedTrue(credentialId, userId)
            .orElseThrow(() ->
                    new CredentialNotFoundException("Credential not found in Trash"));

    // Delete Password History
    passwordHistoryRepository.deleteByCredential(credential);

    // Delete Credential permanently
    credentialRepository.delete(credential);
    logger.info("Credential moved to trash. Credential ID: {}", credential.getId());

    return "Credential permanently deleted successfully";
}
       // Restore Credential
        @Transactional
        public String restoreCredential(Long credentialId, Long userId) {

        Credential credential = credentialRepository
                .findByIdAndUserIdAndDeletedTrue(credentialId, userId)
                .orElseThrow(() ->
                        new CredentialNotFoundException("Credential not found"));

        credential.setDeleted(false);
        credential.setDeletedAt(null);

        credentialRepository.save(credential);
        logger.info("Credential restored successfully. Credential ID: {}", credential.getId());

        return "Credential Restored Successfully";
        }
    // Get Single Credential
    @Cacheable(value = "credentials", key = "#credentialId")
   public CredentialResponse getCredential(Long credentialId, Long userId) {

    Credential credential =
            getAccessibleCredential(credentialId, userId, false);

    return mapToResponse(credential);
}


    // Get All Credentials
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


    return credentials.map(this::mapToResponse);
}
 //search credentials
 public List<CredentialResponse> searchCredentials(Long userId, String keyword) {

    List<Credential> credentials =
            credentialRepository.searchCredentials(userId, keyword);

    return credentials.stream()
            .map(this::mapToResponse)
            .collect(Collectors.toList());
}

   // Filter By Category
public List<CredentialResponse> getCredentialsByCategory(
        Long userId,
        Category category) {

    List<Credential> credentials =
            credentialRepository.findByUserIdAndCategoryAndDeletedFalse(userId, category);

    return credentials.stream()
            .map(this::mapToResponse)
            .collect(Collectors.toList());
}

    // Get Trash Credentials
    public List<CredentialResponse> getTrashCredentials(Long userId) {

    return credentialRepository.findByUserIdAndDeletedTrue(userId)
            .stream()
            .map(this::mapToResponse)
            .collect(Collectors.toList());
}

    // Entity -> Response DTO Mapper
    private CredentialResponse mapToResponse(Credential credential) {

        CredentialResponse response = new CredentialResponse();

        response.setId(credential.getId());
        response.setTitle(credential.getTitle());
        response.setUsername(credential.getUsername());
        response.setWebsiteUrl(credential.getWebsiteUrl());
        response.setNotes(credential.getNotes());
        response.setCategory(credential.getCategory());
        response.setCreatedAt(credential.getCreatedAt());
        response.setUpdatedAt(credential.getUpdatedAt());


        return response;
    }

    //save password history
  private void savePasswordHistory(Credential credential) {

    PasswordHistory latest =
            passwordHistoryRepository.findTopByCredentialOrderByVersionDesc(credential);

    int version = (latest == null) ? 1 : latest.getVersion() + 1;

    PasswordHistory history = new PasswordHistory();
    history.setCredential(credential);
    history.setEncryptedPassword(credential.getEncryptedPassword());
    history.setVersion(version);
    history.setCreatedAt(LocalDateTime.now());

    passwordHistoryRepository.save(history);
}

//check password reuse
private void checkPasswordReuse(Credential credential, String newPassword) {

    List<PasswordHistory> history =
            passwordHistoryRepository.findTop5ByCredentialOrderByVersionDesc(credential);

    for (PasswordHistory passwordHistory : history) {

        String oldPassword =
                aesUtil.decrypt(passwordHistory.getEncryptedPassword());

        if (oldPassword.equals(newPassword)) {
           throw new PasswordReuseException("You cannot reuse your last 5 passwords.");
        }
    }
}

//get accessible credential
private Credential getAccessibleCredential(Long credentialId, Long userId, boolean requireEdit) {

    Credential credential = credentialRepository.findById(credentialId)
            .orElseThrow(() ->
                    new CredentialNotFoundException("Credential not found"));

    if (credential.isDeleted()) {
        throw new CredentialNotFoundException("Credential not found");
    }

    // Owner
    if (credential.getUser().getId().equals(userId)) {
        return credential;
    }

    // Shared User
    CredentialShare share = credentialShareRepository
            .findByCredentialIdAndSharedWithUserIdAndActiveTrue(
                    credentialId,
                    userId)
            .orElseThrow(() ->
        new UnauthorizedShareException("Access denied"));

        if (requireEdit && share.getPermission() != Permission.EDIT) {
        throw new UnauthorizedShareException(
                "You have READ permission only");
        }

    return credential;
}
}