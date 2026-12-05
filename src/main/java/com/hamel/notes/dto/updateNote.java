package com.hamel.notes.dto;

import org.hibernate.validator.constraints.Length;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter 
@AllArgsConstructor 
public class updateNote {

    @NotBlank 
    @Length(max = 100)
    String title;

    @NotBlank 
    @Length(max = 5000)
    String content;
    
}
