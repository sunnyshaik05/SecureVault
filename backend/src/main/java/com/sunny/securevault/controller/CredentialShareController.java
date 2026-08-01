package com.sunny.securevault.controller;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.sunny.securevault.dto.ApiResponse;
import com.sunny.securevault.dto.CredentialResponse;
import com.sunny.securevault.dto.ShareRequest;
import com.sunny.securevault.service.CredentialShareService;
import com.sunny.securevault.dto.UpdatePermissionRequest;
;

@RestController
@RequestMapping("/api/share")
public class CredentialShareController {

    @Autowired
    private CredentialShareService credentialShareService;

    // Share Credential
    @PostMapping
    public ResponseEntity<ApiResponse<String>> shareCredential(
            @RequestParam Long ownerId,
            @RequestBody ShareRequest request) {

        String response =
                credentialShareService.shareCredential(ownerId, request);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        "Credential shared successfully",
                        response
                )
        );
    }
 //get recived crednetials
    @GetMapping("/received")
public ResponseEntity<ApiResponse<List<CredentialResponse>>> getReceivedCredentials(
        @RequestParam Long userId) {

    List<CredentialResponse> credentials =
            credentialShareService.getReceivedCredentials(userId);

    return ResponseEntity.ok(
            new ApiResponse<>(
                    true,
                    "Shared credentials retrieved successfully",
                    credentials
            )
    );
}
 //update perission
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

                @DeleteMapping("/{shareId}")
        public ResponseEntity<ApiResponse<String>> revokeShare(
                @PathVariable Long shareId,
                @RequestParam Long ownerId) {

            String response =
                    credentialShareService.revokeShare(shareId, ownerId);

            return ResponseEntity.ok(
                    new ApiResponse<>(
                            true,
                            "Share revoked successfully",
                            response
                    )
            );
        }
}
