package com.sunny.securevault.controller;

import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;


import com.sunny.securevault.dto.ApiResponse;
import com.sunny.securevault.dto.CredentialRequest;
import com.sunny.securevault.dto.CredentialResponse;
import com.sunny.securevault.entity.Category;
import com.sunny.securevault.service.CredentialService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/vault")
public class CredentialController {
        private static final Logger logger =
        LoggerFactory.getLogger(CredentialController.class);

    @Autowired
    private CredentialService credentialService;


    // Create Credential
    @PostMapping
    public ResponseEntity<ApiResponse<String>> createCredential(
            @Valid @RequestBody CredentialRequest request) {

        String response = credentialService.createCredential(request);

        return ResponseEntity.ok(
                new ApiResponse<>(true,
                        "Credential created successfully",
                        response));
    }


    // Update Credential
    @PutMapping("/{credentialId}")
    public ResponseEntity<ApiResponse<String>> updateCredential(
            @PathVariable Long credentialId,
            @Valid @RequestBody CredentialRequest request) {
                logger.info("Update credential API called for credentialId: {}", credentialId);
        String response =
                credentialService.updateCredential(credentialId, request);

        return ResponseEntity.ok(
                new ApiResponse<>(true,
                        "Credential updated successfully",
                        response));
    }


    // Delete Credential
    @DeleteMapping("/{credentialId}")
    public ResponseEntity<ApiResponse<String>> deleteCredential(
            @PathVariable Long credentialId,
            @RequestParam Long userId) {

        String response =
                credentialService.deleteCredential(credentialId, userId);

        return ResponseEntity.ok(
                new ApiResponse<>(true,
                        "Credential deleted successfully",
                        response));
    }
   
    // Permanent Delete Credential
@DeleteMapping("/{id}/permanent")
public ResponseEntity<ApiResponse<String>> permanentDeleteCredential(
        @PathVariable Long id,
        @RequestParam Long userId) {

    return ResponseEntity.ok(
            new ApiResponse<>(
                    true,
                    "Credential permanently deleted successfully",
                    credentialService.permanentDeleteCredential(id, userId)
            ));
}

// Restore Credential
@PutMapping("/{id}/restore")
public ResponseEntity<ApiResponse<String>> restoreCredential(
        @PathVariable Long id,
        @RequestParam Long userId) {

    return ResponseEntity.ok(
            new ApiResponse<>(
                    true,
                    "Credential restored successfully",
                    credentialService.restoreCredential(id, userId)));
}

    // Get Trash Credentials
    @GetMapping("/trash")
public ResponseEntity<ApiResponse<List<CredentialResponse>>> getTrashCredentials(
        @RequestParam Long userId) {

    return ResponseEntity.ok(
            new ApiResponse<>(
                    true,
                    "Trash retrieved successfully",
                    credentialService.getTrashCredentials(userId)
            )
    );
}                 
    // Get Single Credential
    @GetMapping("/{credentialId}")
    public ResponseEntity<ApiResponse<CredentialResponse>> getCredential(
            @PathVariable Long credentialId,
            @RequestParam Long userId) {

        CredentialResponse credential =
                credentialService.getCredential(credentialId, userId);

        return ResponseEntity.ok(
                new ApiResponse<>(true,
                        "Credential retrieved successfully",
                        credential));
    }


    // Get All Credentials
 @GetMapping
public ResponseEntity<ApiResponse<Page<CredentialResponse>>> getAllCredentials(
        @RequestParam Long userId,
        @RequestParam(required = false) Category category,
        @RequestParam(required = false) String title,
        @RequestParam(required = false) String username,
        @RequestParam(required = false) String website,
        Pageable pageable) {


    Page<CredentialResponse> credentials =
            credentialService.getAllCredentials(
                    userId,
                    category,
                    title,
                    username,
                    website,
                    pageable
            );


    return ResponseEntity.ok(
            new ApiResponse<>(
                    true,
                    "Credentials retrieved successfully",
                    credentials));
}

    // Search Credentials
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<CredentialResponse>>> searchCredentials(
            @RequestParam Long userId,
            @RequestParam String keyword) {

        List<CredentialResponse> credentials =
                credentialService.searchCredentials(userId, keyword);

        return ResponseEntity.ok(
                new ApiResponse<>(true,
                        "Search completed successfully",
                        credentials));
    }
}