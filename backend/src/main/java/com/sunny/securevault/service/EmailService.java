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

    public void sendOtpEmail(String toEmail, String otp) {

        SimpleMailMessage message = new SimpleMailMessage();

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

        } catch (Exception e) {

            System.err.println("========== MAIL ERROR ==========");
            System.err.println("TYPE: " + e.getClass().getName());
            System.err.println("MESSAGE: " + e.getMessage());

            if (e.getCause() != null) {
                System.err.println("CAUSE TYPE: " + e.getCause().getClass().getName());
                System.err.println("CAUSE MESSAGE: " + e.getCause().getMessage());
            }

            e.printStackTrace();

            System.err.println("================================");

            throw new RuntimeException(
                    "SMTP ERROR: " + e.getClass().getSimpleName()
                            + " - " + e.getMessage(),
                    e
            );
        }
    }
}