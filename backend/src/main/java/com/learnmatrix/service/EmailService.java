package com.learnmatrix.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class EmailService {

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${spring.mail.username:not-configured}")
    private String emailUsername;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    public void sendPasswordResetEmail(String toEmail, String resetToken) {
        String resetLink = frontendUrl + "/reset-password?token=" + resetToken;

        // Check if email is configured
        if (mailSender == null || "your-email@gmail.com".equals(emailUsername)
                || "not-configured".equals(emailUsername) || emailUsername.isBlank()) {
            // Development mode - log to console instead of sending email
            log.warn("=================================================================");
            log.warn("EMAIL NOT CONFIGURED - Development Mode");
            log.warn("=================================================================");
            log.warn("Password Reset Email for: {}", toEmail);
            log.warn("Reset Link: {}", resetLink);
            log.warn("Token expires in 1 hour");
            log.warn("=================================================================");
            log.warn("To actually send emails, configure spring.mail properties in application.yml");
            log.warn("=================================================================");
            return;
        }

        // Production mode - send actual email
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(toEmail);
            message.setSubject("Password Reset Request - LearnMatrix");
            message.setText("Hello,\n\n" +
                    "You requested to reset your password. Please click the link below to reset your password:\n\n" +
                    resetLink + "\n\n" +
                    "This link will expire in 1 hour.\n\n" +
                    "If you didn't request this, please ignore this email.\n\n" +
                    "Best regards,\n" +
                    "LearnMatrix Team");

            mailSender.send(message);
            log.info("Password reset email sent to: {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send email to: {}", toEmail, e);
            throw new RuntimeException("Failed to send email. Please try again later.");
        }
    }
}
