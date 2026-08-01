package com.sunny.securevault.service;

import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class AsyncService {
    private static final Logger logger =
        LoggerFactory.getLogger(AsyncService.class);

    @Async("customTaskExecutor")
    public void sendEmail(String email) {

        logger.info("Email task started");
        logger.debug("Running on thread: {}", Thread.currentThread().getName());

        try {
            Thread.sleep(3000); // Simulate email sending
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            logger.error("Async task interrupted", e);
        }

        logger.info("Email sent successfully");
    }

    @Async("customTaskExecutor")
    public void logActivity(String message) {

        logger.info("Activity logging started");
        logger.debug("Running on thread: {}", Thread.currentThread().getName());

        try {
            Thread.sleep(1000);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            logger.error("Async task interrupted", e);
        }

        logger.info("Activity logged");
    }

    @Async("customTaskExecutor")
    public void recalculatePasswordStrength(String password) {

        logger.info("Password strength calculation started");
        logger.debug("Running on thread: {}", Thread.currentThread().getName());

        try {
            Thread.sleep(2000);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            logger.error("Async task interrupted", e);
        }

        logger.info("Password strength recalculated successfully");
    }
}
