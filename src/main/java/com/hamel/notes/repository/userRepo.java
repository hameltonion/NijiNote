package com.hamel.notes.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hamel.notes.model.users;


public interface userRepo extends JpaRepository<users, Long>{

    users findByUsername(String username);

    boolean existsByUsername(String username);
    
}
