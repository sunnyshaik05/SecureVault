package com.sunny.securevault.service;

import java.time.LocalDateTime;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sunny.securevault.dto.ChangePasswordRequest;
import com.sunny.securevault.dto.LoginRequest;
import com.sunny.securevault.dto.RegisterRequest;
import com.sunny.securevault.dto.UpdateProfileRequest;
import com.sunny.securevault.entity.AuditLog;
import com.sunny.securevault.entity.Device;
import com.sunny.securevault.entity.RiskLevel;
import com.sunny.securevault.entity.User;
import com.sunny.securevault.exception.DuplicateEmailException;
import com.sunny.securevault.exception.InvalidCredentialsException;
import com.sunny.securevault.exception.UserNotFoundException;
import com.sunny.securevault.repository.AuditLogRepository;
import com.sunny.securevault.repository.DeviceRepository;
import com.sunny.securevault.repository.UserRepository;
import com.sunny.securevault.security.JwtService;

@Service
public class UserService {

    private static final Logger logger =
            LoggerFactory.getLogger(UserService.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AsyncService asyncService;
    private final AuditLogRepository auditLogRepository;
    private final DeviceRepository deviceRepository;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AsyncService asyncService,
            AuditLogRepository auditLogRepository,
            DeviceRepository deviceRepository) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.asyncService = asyncService;
        this.auditLogRepository = auditLogRepository;
        this.deviceRepository = deviceRepository;
    }

    // =========================================================
    // REGISTER USER
    // =========================================================

    @Transactional
    public String register(RegisterRequest request) {

        if (userRepository.findByEmail(request.getEmail()).isPresent()) {

            logger.warn(
                    "Registration failed. Email already exists: {}",
                    request.getEmail()
            );

            throw new DuplicateEmailException(
                    "Email already exists"
            );
        }

        User user = new User();

        user.setName(request.getName());
        user.setEmail(request.getEmail());

        user.setPassword(
                passwordEncoder.encode(
                        request.getPassword()
                )
        );

        // New registrations are USER by default
        user.setRole("USER");

        userRepository.save(user);

        logger.info(
                "User registered successfully: {}",
                request.getEmail()
        );

        asyncService.sendEmail(request.getEmail());

        asyncService.logActivity(
                "New user registered: " + request.getEmail()
        );

        asyncService.recalculatePasswordStrength(
                request.getPassword()
        );

        return "User Registered Successfully";
    }

    // =========================================================
    // LOGIN USER
    // =========================================================

    @Transactional
    public String login(
            LoginRequest request,
            String ipAddress,
            String deviceInfo) {

        String email = request.getEmail();

        User user = userRepository
                .findByEmail(email)
                .orElse(null);

        // =====================================================
        // USER NOT FOUND
        // =====================================================

        if (user == null) {

            saveLoginAudit(
                    email,
                    false,
                    RiskLevel.MEDIUM,
                    true,
                    "Login attempt for unknown user",
                    ipAddress,
                    deviceInfo
            );

            logger.warn(
                    "Login failed. User not found: {}",
                    email
            );

            throw new UserNotFoundException(
                    "User not found"
            );
        }

        // =====================================================
        // PASSWORD VERIFICATION
        // =====================================================

        if (passwordEncoder.matches(
                request.getPassword(),
                user.getPassword())) {

            // =================================================
            // DEVICE DETECTION
            // =================================================

            boolean newDevice = false;

            var existingDevice =
                    deviceRepository.findByEmailAndDeviceInfo(
                            email,
                            deviceInfo
                    );

            if (existingDevice.isEmpty()) {

                Device device = new Device();

                device.setEmail(email);
                device.setDeviceInfo(deviceInfo);
                device.setIpAddress(ipAddress);
                device.setFirstSeen(LocalDateTime.now());
                device.setLastSeen(LocalDateTime.now());

                deviceRepository.save(device);

                newDevice = true;

                logger.info(
                        "New device detected for user: {}",
                        email
                );

            } else {

                Device device = existingDevice.get();

                device.setIpAddress(ipAddress);
                device.setLastSeen(LocalDateTime.now());

                deviceRepository.save(device);
            }

            // =================================================
            // LOGIN AUDIT
            // =================================================

            if (newDevice) {

                saveLoginAudit(
                        email,
                        true,
                        RiskLevel.MEDIUM,
                        true,
                        "New device detected during login",
                        ipAddress,
                        deviceInfo
                );

            } else {

                saveLoginAudit(
                        email,
                        true,
                        RiskLevel.LOW,
                        false,
                        null,
                        ipAddress,
                        deviceInfo
                );
            }

            // =================================================
            // GENERATE JWT WITH ROLE
            // =================================================

            String token =
                    jwtService.generateToken(
                            user.getEmail(),
                            user.getRole()
                    );

            logger.info(
                    "Login successful for user: {} with role: {}",
                    email,
                    user.getRole()
            );

            asyncService.logActivity(
                    "User logged in: " + email
            );

            return token;
        }

        // =====================================================
        // FAILED LOGIN
        // =====================================================

        long failedAttempts =
                auditLogRepository
                        .countByPerformedByAndActionAndSuccessFalse(
                                email,
                                "LOGIN"
                        ) + 1;

        RiskLevel riskLevel;
        boolean securityAlert;
        String alertMessage = null;

        if (failedAttempts >= 5) {

            riskLevel = RiskLevel.HIGH;
            securityAlert = true;

            alertMessage =
                    "Multiple failed login attempts detected";

        } else if (failedAttempts >= 3) {

            riskLevel = RiskLevel.MEDIUM;
            securityAlert = true;

            alertMessage =
                    "Repeated failed login attempts detected";

        } else {

            riskLevel = RiskLevel.LOW;
            securityAlert = false;
        }

        saveLoginAudit(
                email,
                false,
                riskLevel,
                securityAlert,
                alertMessage,
                ipAddress,
                deviceInfo
        );

        logger.warn(
                "Login failed for user: {}. Failed attempts: {}",
                email,
                failedAttempts
        );

        throw new InvalidCredentialsException(
                "Invalid Credentials"
        );
    }

    // =========================================================
    // SAVE LOGIN AUDIT
    // =========================================================

    private void saveLoginAudit(
            String email,
            boolean success,
            RiskLevel riskLevel,
            boolean securityAlert,
            String alertMessage,
            String ipAddress,
            String deviceInfo) {

        AuditLog auditLog = new AuditLog();

        auditLog.setAction("LOGIN");
        auditLog.setEntityType("Authentication");
        auditLog.setEntityId(null);
        auditLog.setPerformedBy(email);

        auditLog.setTimestamp(
                LocalDateTime.now()
        );

        auditLog.setSuccess(success);

        auditLog.setIpAddress(ipAddress);
        auditLog.setDeviceInfo(deviceInfo);

        auditLog.setRiskLevel(riskLevel);

        auditLog.setSecurityAlert(
                securityAlert
        );

        auditLog.setAlertMessage(
                alertMessage
        );

        auditLogRepository.save(auditLog);
    }

    // =========================================================
    // GET CURRENT USER
    // =========================================================

    @Transactional(readOnly = true)
    public User getCurrentUser(String email) {

        return userRepository
                .findByEmail(email)
                .orElseThrow(() ->
                        new UserNotFoundException(
                                "User not found"
                        )
                );
    }

    // =========================================================
    // UPDATE PROFILE
    // =========================================================

    @Transactional
    public User updateProfile(
            String email,
            UpdateProfileRequest request) {

        User user =
                userRepository
                        .findByEmail(email)
                        .orElseThrow(() ->
                                new UserNotFoundException(
                                        "User not found"
                                )
                        );

        if (request.getName() != null &&
                !request.getName().trim().isEmpty()) {

            user.setName(
                    request.getName().trim()
            );
        }

        User updatedUser =
                userRepository.save(user);

        logger.info(
                "Profile updated successfully for user: {}",
                email
        );

        return updatedUser;
    }

    // =========================================================
    // CHANGE PASSWORD
    // =========================================================

    @Transactional
    public void changePassword(
            String email,
            ChangePasswordRequest request) {

        User user =
                userRepository
                        .findByEmail(email)
                        .orElseThrow(() ->
                                new UserNotFoundException(
                                        "User not found"
                                )
                        );

        // =====================================================
        // CHECK CURRENT PASSWORD
        // =====================================================

        if (!passwordEncoder.matches(
                request.getCurrentPassword(),
                user.getPassword())) {

            throw new IllegalArgumentException(
                    "Current password is incorrect"
            );
        }

        // =====================================================
        // PREVENT SAME PASSWORD
        // =====================================================

        if (passwordEncoder.matches(
                request.getNewPassword(),
                user.getPassword())) {

            throw new IllegalArgumentException(
                    "New password must be different from current password"
            );
        }

        // =====================================================
        // HASH NEW PASSWORD
        // =====================================================

        user.setPassword(
                passwordEncoder.encode(
                        request.getNewPassword()
                )
        );

        userRepository.save(user);

        logger.info(
                "Password changed successfully for user: {}",
                email
        );
    }

    // =========================================================
    // LOGOUT
    // =========================================================

    @Transactional
    public void logout(String email) {

        AuditLog auditLog = new AuditLog();

        auditLog.setAction("LOGOUT");
        auditLog.setEntityType("Authentication");
        auditLog.setEntityId(null);
        auditLog.setPerformedBy(email);

        auditLog.setTimestamp(
                LocalDateTime.now()
        );

        auditLog.setSuccess(true);

        auditLog.setRiskLevel(
                RiskLevel.LOW
        );

        auditLog.setSecurityAlert(false);
        auditLog.setAlertMessage(null);

        auditLogRepository.save(auditLog);

        logger.info(
                "User logged out: {}",
                email
        );
    }
}
