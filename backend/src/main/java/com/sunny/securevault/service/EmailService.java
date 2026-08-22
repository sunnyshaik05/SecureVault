
package com.sunny.securevault.service;

import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

@Service
public class EmailService {

    private static final String BREVO_API_URL =
            "https://api.brevo.com/v3/smtp/email";

    private final RestTemplate restTemplate;

    @Value("${brevo.api.key}")
    private String brevoApiKey;

    public EmailService() {
        this.restTemplate = new RestTemplate();
    }

    // =========================================================
    // SEND OTP EMAIL USING BREVO HTTP API
    // =========================================================

    public void sendOtpEmail(String toEmail, String otp) {

        System.out.println("========================================");
        System.out.println("BREVO HTTP API - SENDING OTP");
        System.out.println("TO = " + toEmail);
        System.out.println("========================================");

        try {

            // -------------------------------------------------
            // HEADERS
            // -------------------------------------------------

            HttpHeaders headers = new HttpHeaders();

            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("api-key", brevoApiKey);
            headers.set("accept", "application/json");

            // -------------------------------------------------
            // SENDER
            // -------------------------------------------------

            Map<String, String> sender = new HashMap<>();
            sender.put("name", "SecureVault");
            sender.put("email", "saniyashaik1922@gmail.com");

            // -------------------------------------------------
            // RECIPIENT
            // -------------------------------------------------

            Map<String, String> recipient = new HashMap<>();
            recipient.put("email", toEmail);

            // -------------------------------------------------
            // REQUEST BODY
            // -------------------------------------------------

            Map<String, Object> requestBody = new HashMap<>();

            requestBody.put("sender", sender);
            requestBody.put("to", new Map[]{recipient});

            requestBody.put(
                    "subject",
                    "SecureVault - Your Verification Code"
            );

            requestBody.put(
                    "textContent",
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

            HttpEntity<Map<String, Object>> request =
                    new HttpEntity<>(requestBody, headers);

            // -------------------------------------------------
            // SEND REQUEST TO BREVO
            // -------------------------------------------------

            ResponseEntity<String> response =
                    restTemplate.postForEntity(
                            BREVO_API_URL,
                            request,
                            String.class
                    );

            // -------------------------------------------------
            // SUCCESS
            // -------------------------------------------------

            System.out.println("========================================");
            System.out.println("OTP EMAIL SENT SUCCESSFULLY");
            System.out.println("BREVO RESPONSE STATUS = "
                    + response.getStatusCode());
            System.out.println("BREVO RESPONSE = "
                    + response.getBody());
            System.out.println("========================================");

        } catch (RestClientException e) {

            // -------------------------------------------------
            // BREVO / NETWORK ERROR
            // -------------------------------------------------

            System.out.println("========================================");
            System.out.println("OTP EMAIL FAILED");
            System.out.println("BREVO HTTP API ERROR");
            System.out.println("ERROR = " + e.getMessage());
            System.out.println("========================================");

            e.printStackTrace();

            throw e;

        } catch (Exception e) {

            // -------------------------------------------------
            // OTHER ERROR
            // -------------------------------------------------

            System.out.println("========================================");
            System.out.println("OTP EMAIL FAILED");
            System.out.println("UNEXPECTED ERROR");
            System.out.println("ERROR = " + e.getMessage());
            System.out.println("========================================");

            e.printStackTrace();

            throw e;
        }
    }
}
