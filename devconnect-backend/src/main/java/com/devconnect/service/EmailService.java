package com.devconnect.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class EmailService {

    // For now, we mock the email service as per instructions to support stubbing
    // If SMTP credentials are provided later, Spring's JavaMailSender can be wired here.

    public void sendVerificationEmail(String to, String token) {
        String url = "http://localhost:5173/verify-email?token=" + token;
        log.info("Sending verification email to: {}", to);
        log.info("Click here to verify your email: {}", url);
    }

    public void sendPasswordResetEmail(String to, String token) {
        String url = "http://localhost:5173/reset-password?token=" + token;
        log.info("Sending password reset email to: {}", to);
        log.info("Click here to reset your password: {}", url);
    }
}
