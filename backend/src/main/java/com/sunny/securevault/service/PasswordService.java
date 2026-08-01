package com.sunny.securevault.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Collections;

import org.springframework.stereotype.Service;
import java.security.SecureRandom;


import com.sunny.securevault.dto.PasswordStrengthResponse;
import com.sunny.securevault.dto.PasswordGeneratorRequest;
import com.sunny.securevault.dto.PasswordGeneratorResponse;

@Service
public class PasswordService {

    public PasswordStrengthResponse analyzePassword(String password) {

        int score = 0;
        List<String> feedback = new ArrayList<>();

        // Length
        if (password.length() >= 8) {
            score++;
        } else {
            feedback.add("Password should be at least 8 characters long.");
        }

        // Uppercase
        if (password.matches(".*[A-Z].*")) {
            score++;
        } else {
            feedback.add("Add at least one uppercase letter.");
        }

        // Lowercase
        if (password.matches(".*[a-z].*")) {
            score++;
        } else {
            feedback.add("Add at least one lowercase letter.");
        }

        // Number
        if (password.matches(".*\\d.*")) {
            score++;
        } else {
            feedback.add("Add at least one number.");
        }

        // Special Character
        if (password.matches(".*[!@#$%^&*()_+\\-=\\[\\]{};':\"\\\\|,.<>/?].*")) {
            score++;
        } else {
            feedback.add("Add at least one special character.");
        }

        // Sequential Patterns
       String lowerPassword = password.toLowerCase();

       if (lowerPassword.contains("1234") ||
      lowerPassword.contains("abcd") ||
      lowerPassword.contains("qwerty")) {
       score--;
      feedback.add("Avoid sequential patterns like 1234, abcd or qwerty.");  
  }
  // Common Dictionary Words
String[] commonWords = {
        "password",
        "admin",
        "welcome",
        "letmein",
        "qwerty",
        "123456"
};
for (String word : commonWords) {
    if (lowerPassword.contains(word)) {
        score--;
        feedback.add("Avoid common dictionary words.");
        break;
    }
}
if (score < 0) {
    score = 0;
}
        String strength;

        if (score <= 2) {
            strength = "Weak";
        } else if (score <= 4) {
            strength = "Medium";
        } else {
            strength = "Strong";
        }

        return new PasswordStrengthResponse(score, strength, feedback);
    }
    public PasswordGeneratorResponse generatePassword(PasswordGeneratorRequest request) {

    String upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    String lower = "abcdefghijklmnopqrstuvwxyz";
    String numbers = "0123456789";
    String symbols = "!@#$%^&*()_-+=<>?";

    SecureRandom random = new SecureRandom();

    StringBuilder allCharacters = new StringBuilder();
    List<Character> passwordChars = new ArrayList<>();

    // Add at least one uppercase
    if (request.isUppercase()) {
        allCharacters.append(upper);
        passwordChars.add(upper.charAt(random.nextInt(upper.length())));
    }

    // Add at least one lowercase
    if (request.isLowercase()) {
        allCharacters.append(lower);
        passwordChars.add(lower.charAt(random.nextInt(lower.length())));
    }

    // Add at least one number
    if (request.isNumbers()) {
        allCharacters.append(numbers);
        passwordChars.add(numbers.charAt(random.nextInt(numbers.length())));
    }

    // Add at least one symbol
    if (request.isSymbols()) {
        allCharacters.append(symbols);
        passwordChars.add(symbols.charAt(random.nextInt(symbols.length())));
    }

    // Validation
    if (allCharacters.length() == 0) {
        throw new IllegalArgumentException("Select at least one character type.");
    }

    // Fill remaining characters
    while (passwordChars.size() < request.getLength()) {

        passwordChars.add(
                allCharacters.charAt(
                        random.nextInt(allCharacters.length())
                )
        );
    }

    // Shuffle password
    Collections.shuffle(passwordChars, random);

    StringBuilder password = new StringBuilder();

    for (Character c : passwordChars) {
        password.append(c);
    }

    return new PasswordGeneratorResponse(password.toString());
}
}