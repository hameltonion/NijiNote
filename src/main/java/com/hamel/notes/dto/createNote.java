package com.hamel.notes.dto;

import java.time.LocalDateTime;

import org.hibernate.validator.constraints.Length;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;


@Getter 
public class createNote {

    @NotBlank 
    @Length(max = 100)
    String title;

    @NotBlank 
    @Length(max = 5000)
    String content;

    LocalDateTime createdAt;

    public createNote(@NotBlank String title, @NotBlank String content,
            LocalDateTime createdAt) {
        this.title = title;
        this.content = content;
        this.createdAt = LocalDateTime.now();
    }
    
}
