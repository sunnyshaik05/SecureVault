package com.sunny.securevault.exception;

public class UnauthorizedShareException extends RuntimeException {

    public UnauthorizedShareException(String message) {
        super(message);
    }
}