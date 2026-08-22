package com.sunny.securevault.service;

import java.security.SecureRandom;
import java.util.concurrent.TimeUnit;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

@Service
public class OtpService {

    private final StringRedisTemplate redisTemplate;
    private final EmailService emailService;

    private final SecureRandom secureRandom = new SecureRandom();

    // OTP valid for 5 minutes
    private static final long OTP_EXPIRY_MINUTES = 5;

    public OtpService(
            StringRedisTemplate redisTemplate,
            EmailService emailService) {

        this.redisTemplate = redisTemplate;
        this.emailService = emailService;
    }

    // =========================================================
    // GENERATE + SEND OTP
    // =========================================================

    public void generateAndSendOtp(String email) {

        // Generate 6-digit OTP
        String otp = String.format(
                "%06d",
                secureRandom.nextInt(1_000_000)
        );

        // Redis key
        String redisKey = "mfa:otp:" + email;

        // Store OTP in Redis
        redisTemplate.opsForValue().set(
                redisKey,
                otp,
                OTP_EXPIRY_MINUTES,
                TimeUnit.MINUTES
        );

        // Send OTP to user's registered email
        emailService.sendOtpEmail(email, otp);
    }

    // =========================================================
    // VERIFY OTP
    // =========================================================

    public boolean verifyOtp(String email, String enteredOtp) {

        String redisKey = "mfa:otp:" + email;

        String storedOtp =
                redisTemplate.opsForValue().get(redisKey);

        // OTP not found / expired
        if (storedOtp == null) {
            return false;
        }

        // Compare OTP
        if (!storedOtp.equals(enteredOtp)) {
            return false;
        }

        // OTP is valid → delete it so it cannot be reused
        redisTemplate.delete(redisKey);

        return true;
    }
}