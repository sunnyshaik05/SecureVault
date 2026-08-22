package com.sunny.securevault.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.sunny.securevault.dto.ApiResponse;
import com.sunny.securevault.dto.CredentialResponse;
import com.sunny.securevault.dto.ShareRequest;
import com.sunny.securevault.dto.SharedCredentialResponse;
import com.sunny.securevault.dto.UpdatePermissionRequest;
import com.sunny.securevault.service.CredentialShareService;

@RestController
@RequestMapping("/api/share")
public class CredentialShareController {

    private final CredentialShareService credentialShareService;

    public CredentialShareController(
            CredentialShareService credentialShareService) {
        this.credentialShareService = credentialShareService;
    }

    // =========================================================
    // SHARE CREDENTIAL
    // =========================================================

    @PostMapping
    public ResponseEntity<ApiResponse<String>> shareCredential(
            @RequestParam Long ownerId,
            @RequestBody ShareRequest request) {

        String response =
                credentialShareService.shareCredential(
                        ownerId,
                        request);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Credential shared successfully",
                        response
                )
        );
    }

    // =========================================================
    // GET RECEIVED SHARED CREDENTIALS
    // =========================================================

    @GetMapping("/received")
    public ResponseEntity<ApiResponse<List<SharedCredentialResponse>>>
            getReceivedCredentials(
                    @RequestParam Long userId) {

        List<SharedCredentialResponse> credentials =
                credentialShareService.getReceivedCredentials(userId);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Shared credentials retrieved successfully",
                        credentials
                )
        );
    }

    // =========================================================
    // GET CREDENTIALS SHARED BY ME
    // =========================================================

    @GetMapping("/owner")
    public ResponseEntity<ApiResponse<List<SharedCredentialResponse>>>
            getSharedByOwner(
                    @RequestParam Long ownerId) {

        List<SharedCredentialResponse> credentials =
                credentialShareService.getSharedByOwner(ownerId);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Shared credentials retrieved successfully",
                        credentials
                )
        );
    }

    // =========================================================
    // UPDATE PERMISSION
    // =========================================================

    @PutMapping("/{shareId}")
    public ResponseEntity<ApiResponse<String>> updatePermission(
            @PathVariable Long shareId,
            @RequestParam Long ownerId,
            @RequestBody UpdatePermissionRequest request) {

        String response =
                credentialShareService.updatePermission(
                        shareId,
                        ownerId,
                        request);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Permission updated successfully",
                        response
                )
        );
    }

    // =========================================================
    // REVOKE SHARE
    // =========================================================

    @DeleteMapping("/{shareId}")
    public ResponseEntity<ApiResponse<String>> revokeShare(
            @PathVariable Long shareId,
            @RequestParam Long ownerId) {

        String response =
                credentialShareService.revokeShare(
                        shareId,
                        ownerId);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Share revoked successfully",
                        response
                )
        );
    }

   // =========================================================
// READ SHARED CREDENTIAL
// =========================================================
@GetMapping("/{shareId}/read")
public ResponseEntity<ApiResponse<CredentialResponse>> readSharedCredential(
        @PathVariable("shareId") Long shareId,
        @RequestParam("userId") Long userId) {

    System.out.println("=================================");
    System.out.println("READ CONTROLLER HIT");
    System.out.println("SHARE ID = " + shareId);
    System.out.println("USER ID = " + userId);
    System.out.println("=================================");

    CredentialResponse response =
            credentialShareService.readSharedCredential(
                    shareId,
                    userId);

    return ResponseEntity.ok(
            new ApiResponse<>(
                    true,
                    "Shared credential retrieved successfully",
                    response
            )
    );
}


// =========================================================
// EDIT SHARED CREDENTIAL
// =========================================================

@PutMapping("/{shareId}/edit")
public ResponseEntity<ApiResponse<String>>
        updateSharedCredential(
                @PathVariable Long shareId,
                @RequestParam Long userId,
                @RequestBody CredentialResponse request) {

    String response =
            credentialShareService.updateSharedCredential(
                    shareId,
                    userId,
                    request);

    return ResponseEntity.ok(
            new ApiResponse<>(
                    true,
                    "Shared credential updated successfully",
                    response
            )
    );
}
}