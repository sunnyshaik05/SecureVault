package com.sunny.securevault.exception;

public class ShareNotAllowedException extends RuntimeException {

    public ShareNotAllowedException(String message) {
        super(message);
    }
}
