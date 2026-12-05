package com.hamel.notes.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter 
@NoArgsConstructor 
@AllArgsConstructor 
public class userRegisterInput {

    @NotBlank 
    String username;

    @NotBlank
    @Size(min=8)
    String password;
    
}
