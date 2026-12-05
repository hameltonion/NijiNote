package com.hamel.notes.service;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.stereotype.Service;

import com.hamel.notes.model.users;
import com.hamel.notes.repository.userRepo;

@Service 
public class loginService implements UserDetailsService {

    private final userRepo repo;

    public loginService(userRepo repo) {
        this.repo = repo;
    }

    @Override
    public UserDetails loadUserByUsername(String username){

        users u = repo.findByUsername(username);

        return u;
    }

}
