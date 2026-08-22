package com.sunny.securevault.controller;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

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

    private final CredentialService credentialService;

    public CredentialController(
            CredentialService credentialService) {

        this.credentialService = credentialService;
    }


    // =========================================================
    // CREATE CREDENTIAL
    // =========================================================

    @PostMapping
    public ResponseEntity<ApiResponse<String>> createCredential(
            @Valid @RequestBody CredentialRequest request) {

        logger.info(
                "CREATE CREDENTIAL REQUEST: userId={}, title={}, username={}, category={}",
                request.getUserId(),
                request.getTitle(),
                request.getUsername(),
                request.getCategory()
        );

        try {

            String response =
                    credentialService.createCredential(request);

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Credential created successfully",
                            response
                    )
            );

        } catch (Exception e) {

            logger.error(
                    "CREATE CREDENTIAL FAILED",
                    e
            );

            return ResponseEntity.badRequest().body(
                    new ApiResponse<>(
                            false,
                            e.getMessage(),
                            null
                    )
            );
        }
    }


    // =========================================================
    // UPDATE CREDENTIAL
    // =========================================================

    @PutMapping("/{credentialId}")
    public ResponseEntity<ApiResponse<String>> updateCredential(
            @PathVariable Long credentialId,
            @Valid @RequestBody CredentialRequest request) {

        logger.info(
                "Update credential API called for credentialId: {}",
                credentialId
        );

        String response =
                credentialService.updateCredential(
                        credentialId,
                        request
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Credential updated successfully",
                        response
                )
        );
    }


    // =========================================================
    // DELETE CREDENTIAL - MOVE TO TRASH
    // =========================================================

    @DeleteMapping("/{credentialId}")
    public ResponseEntity<ApiResponse<String>> deleteCredential(
            @PathVariable Long credentialId,
            @RequestParam Long userId) {

        String response =
                credentialService.deleteCredential(
                        credentialId,
                        userId
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Credential deleted successfully",
                        response
                )
        );
    }


    // =========================================================
    // TOGGLE FAVORITE
    // =========================================================

    @PutMapping("/{credentialId}/favorite")
    public ResponseEntity<ApiResponse<String>> toggleFavorite(
            @PathVariable Long credentialId,
            @RequestParam Long userId) {

        logger.info(
                "Toggle favorite request. credentialId={}, userId={}",
                credentialId,
                userId
        );

        String response =
                credentialService.toggleFavorite(
                        credentialId,
                        userId
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        response,
                        response
                )
        );
    }


    // =========================================================
    // PERMANENT DELETE
    // =========================================================

    @DeleteMapping("/{credentialId}/permanent")
    public ResponseEntity<ApiResponse<String>> permanentDeleteCredential(
            @PathVariable Long credentialId,
            @RequestParam Long userId) {

        String response =
                credentialService.permanentDeleteCredential(
                        credentialId,
                        userId
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Credential permanently deleted successfully",
                        response
                )
        );
    }


    // =========================================================
    // RESTORE CREDENTIAL
    // =========================================================

    @PutMapping("/{credentialId}/restore")
    public ResponseEntity<ApiResponse<String>> restoreCredential(
            @PathVariable Long credentialId,
            @RequestParam Long userId) {

        String response =
                credentialService.restoreCredential(
                        credentialId,
                        userId
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Credential restored successfully",
                        response
                )
        );
    }


    // =========================================================
    // GET TRASH
    // =========================================================

    @GetMapping("/trash")
    public ResponseEntity<ApiResponse<List<CredentialResponse>>>
            getTrashCredentials(
                    @RequestParam Long userId) {

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Trash retrieved successfully",
                        credentialService.getTrashCredentials(userId)
                )
        );
    }


    // =========================================================
    // GET SINGLE CREDENTIAL
    // =========================================================

    @GetMapping("/{credentialId}")
    public ResponseEntity<ApiResponse<CredentialResponse>>
            getCredential(
                    @PathVariable Long credentialId,
                    @RequestParam Long userId) {

        CredentialResponse credential =
                credentialService.getCredential(
                        credentialId,
                        userId
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Credential retrieved successfully",
                        credential
                )
        );
    }


    // =========================================================
    // GET ALL CREDENTIALS
    // =========================================================

    @GetMapping
    public ResponseEntity<ApiResponse<Page<CredentialResponse>>>
            getAllCredentials(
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
                        credentials
                )
        );
    }


    // =========================================================
    // SEARCH CREDENTIALS
    // =========================================================

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<CredentialResponse>>>
            searchCredentials(
                    @RequestParam Long userId,
                    @RequestParam String keyword) {

        List<CredentialResponse> credentials =
                credentialService.searchCredentials(
                        userId,
                        keyword
                );

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Search completed successfully",
                        credentials
                )
        );
    }
}

