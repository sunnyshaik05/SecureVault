package com.sunny.securevault.service;

import java.time.LocalDateTime;
import java.util.stream.Collectors;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sunny.securevault.dto.CredentialResponse;
import com.sunny.securevault.dto.ShareRequest;
import com.sunny.securevault.entity.Credential;
import com.sunny.securevault.entity.CredentialShare;
import com.sunny.securevault.entity.User;
import com.sunny.securevault.exception.CredentialNotFoundException;
import com.sunny.securevault.exception.DuplicateShareException;
import com.sunny.securevault.exception.ShareNotAllowedException;
import com.sunny.securevault.exception.UnauthorizedShareException;
import com.sunny.securevault.exception.UserNotFoundException;
import com.sunny.securevault.repository.CredentialRepository;
import com.sunny.securevault.repository.CredentialShareRepository;
import com.sunny.securevault.repository.UserRepository;
import com.sunny.securevault.dto.UpdatePermissionRequest;
import com.sunny.securevault.exception.ShareNotFoundException;

@Service
public class CredentialShareService {
        private static final Logger logger =
        LoggerFactory.getLogger(CredentialShareService.class);

    @Autowired
    private CredentialShareRepository credentialShareRepository;

    @Autowired
    private CredentialRepository credentialRepository;

    @Autowired
    private UserRepository userRepository;

    @Transactional
    public String shareCredential(Long ownerId, ShareRequest request) {

        Credential credential = credentialRepository
                .findById(request.getCredentialId())
                .orElseThrow(() ->
                        new CredentialNotFoundException("Credential not found"));

        // Soft deleted credential cannot be shared
        if (credential.isDeleted()) {
            throw new ShareNotAllowedException(
                    "Deleted credentials cannot be shared");
        }

        // Only owner can share
        if (!credential.getUser().getId().equals(ownerId)) {
            throw new UnauthorizedShareException(
                    "Only owner can share credentials");
        }

        // Find user to share with
        User sharedUser = userRepository
                .findByEmail(request.getSharedWithEmail())
                .orElseThrow(() ->
                        new UserNotFoundException("User not found"));

        // Cannot share with yourself
        if (sharedUser.getId().equals(ownerId)) {
            throw new ShareNotAllowedException(
                    "You cannot share a credential with yourself");
        }

        // Prevent duplicate sharing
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
        logger.info("Credential shared successfully. Credential ID: {}", credential.getId());

        return "Credential shared successfully";
    }
    //get recieved credentials
    public List<CredentialResponse> getReceivedCredentials(Long userId) {

    List<CredentialShare> shares =
        credentialShareRepository.findActiveSharedCredentials(userId);

    return shares.stream()
            .map(share -> {

                Credential credential = share.getCredential();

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

            })
            .collect(Collectors.toList());
}

       //update permission
          @Transactional
          public String updatePermission(
                  Long shareId,
                  Long ownerId,
                  UpdatePermissionRequest request) {

              CredentialShare share = credentialShareRepository
                      .findByIdAndActiveTrue(shareId)
                      .orElseThrow(() ->
                              new ShareNotFoundException("Share not found"));

              if (!share.getOwner().getId().equals(ownerId)) {
                  throw new UnauthorizedShareException(
                          "Only owner can update permission");
              }

              share.setPermission(request.getPermission());

              credentialShareRepository.save(share);
              logger.info("Share permission updated. Share ID: {}", share.getId());

              return "Permission updated successfully";
}

// revoked 
        @Transactional
        public String revokeShare(Long shareId, Long ownerId) {

            CredentialShare share = credentialShareRepository
                    .findByIdAndActiveTrue(shareId)
                    .orElseThrow(() ->
                            new ShareNotFoundException("Share not found"));

            if (!share.getOwner().getId().equals(ownerId)) {
                throw new UnauthorizedShareException(
                        "Only owner can revoke sharing");
            }

            share.setActive(false);

            credentialShareRepository.save(share);
            logger.info("Credential sharing revoked. Share ID: {}", share.getId());

            return "Share revoked successfully";
        }
}