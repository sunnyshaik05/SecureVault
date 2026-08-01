package com.sunny.securevault.exception;

public class ShareNotFoundException extends RuntimeException {

    public ShareNotFoundException(String message) {
        super(message);
    }
}