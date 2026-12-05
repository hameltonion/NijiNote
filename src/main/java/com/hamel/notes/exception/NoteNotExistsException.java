package com.hamel.notes.exception;

public class NoteNotExistsException extends RuntimeException {

    public NoteNotExistsException(String message) {
        super(message);
    }
    
}
