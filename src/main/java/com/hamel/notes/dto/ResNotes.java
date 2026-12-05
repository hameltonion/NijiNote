package com.hamel.notes.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@AllArgsConstructor 
@NoArgsConstructor 
@Setter 
@Getter 
public class ResNotes {

    String title;
    String content;
    LocalDateTime createdAt;
    LocalDateTime updatedAt;
    
}
