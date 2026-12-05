package com.hamel.notes.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.hamel.notes.model.notes;


public interface notesRepo extends JpaRepository<notes, Long>{

    public List<notes> findAllById(Long id);
    
    List<notes> findAllByUser_Id(Long userId);

}
