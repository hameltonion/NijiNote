package com.hamel.notes.exception;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.hamel.notes.dto.regResMsg;

@RestControllerAdvice 
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<regResMsg> invalidInputHandler(){
        return ResponseEntity.status(400).body(new regResMsg("Invalid request format, check API doc for API contract."));
    }

    @ExceptionHandler(NoteNotExistsException.class)
    public ResponseEntity<String> noteExistsWithIDExceptionHandler(NoteNotExistsException e){
        return ResponseEntity.status(404).body(e.getMessage());
    }
    
}
