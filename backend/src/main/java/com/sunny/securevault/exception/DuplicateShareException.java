package com.sunny.securevault.exception;

public class DuplicateShareException extends RuntimeException {

    public DuplicateShareException(String message) {
        super(message);
    }
}