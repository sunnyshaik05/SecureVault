package com.sunny.securevault.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Autowired
    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    // =========================================================
    // SEND OTP EMAIL
    // =========================================================

    public void sendOtpEmail(String toEmail, String otp) {

        SimpleMailMessage message = new SimpleMailMessage();

        // Brevo verified sender
        message.setFrom("saniyashaik1922@gmail.com");

        message.setTo(toEmail);

        message.setSubject("SecureVault - Your Verification Code");

        message.setText(
                "Hello,\n\n"
                        + "Your SecureVault verification code is:\n\n"
                        + otp
                        + "\n\n"
                        + "This code is valid for a limited time.\n"
                        + "Please do not share this code with anyone.\n\n"
                        + "If you did not request this code, please ignore this email.\n\n"
                        + "Regards,\n"
                        + "SecureVault Security Team"
        );

        try {

            mailSender.send(message);

            System.out.println("========================================");
            System.out.println("OTP EMAIL SENT SUCCESSFULLY");
            System.out.println("TO = " + toEmail);
            System.out.println("========================================");

        } catch (Exception e) {

            System.out.println("========================================");
            System.out.println("OTP EMAIL FAILED");
            System.out.println("ERROR = " + e.getMessage());
            System.out.println("========================================");

            e.printStackTrace();

            throw e;
        }
    }
}