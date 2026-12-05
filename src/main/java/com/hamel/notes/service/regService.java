package com.hamel.notes.service;

import java.net.URI;

import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.hamel.notes.dto.regResMsg;
import com.hamel.notes.dto.userRegisterInput;
import com.hamel.notes.model.users;
import com.hamel.notes.repository.userRepo;

@Service 
public class regService {

    private final userRepo repo;
    private final PasswordEncoder encoder;

    public regService(userRepo repo, PasswordEncoder encoder) {
        this.repo = repo;
        this.encoder = encoder;
    }

    public ResponseEntity<regResMsg> createUser(userRegisterInput u){
        if(repo.existsByUsername(u.getUsername())){
            return ResponseEntity.status(409).body(new regResMsg("User already exists."));
        }
        String hashedPassword = encoder.encode(u.getPassword());
        users usr = new users(u.getUsername(), hashedPassword);
        repo.save(usr);
        return ResponseEntity.created(URI.create("/api/auth/register")).body(new regResMsg("Successfully registered the user."));
    }

}