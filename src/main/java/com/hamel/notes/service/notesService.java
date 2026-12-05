package com.hamel.notes.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.hamel.notes.dto.ResNotes;
import com.hamel.notes.dto.createNote;
import com.hamel.notes.dto.updateNote;
import com.hamel.notes.exception.NoteNotExistsException;
import com.hamel.notes.exception.UserNotAuthorized;
import com.hamel.notes.model.notes;
import com.hamel.notes.model.users;
import com.hamel.notes.repository.notesRepo;

@Service
public class notesService {

    private final notesRepo nRepo;


    public notesService(notesRepo nRepo) {
        this.nRepo = nRepo;
    }

    public users current(){ 
        Authentication a = SecurityContextHolder.getContext().getAuthentication();
        users u = (users) a.getPrincipal();
        return u;
    }

    public List<ResNotes> getNotes() {
        Long id = current().getId();
        // System.out.println("current user id " + id );
        List<notes> list = nRepo.findAllByUser_Id(id);
        // System.out.println("current list size " + list.size());
        List<ResNotes> res = new ArrayList<>();
        for(notes note : list) {
            res.add(new ResNotes(
                note.getTitle(),
                note.getContent(),
                note.getCreatedAt(),
                note.getUpdatedAt()
            ));            
        }

        return res;
    }

    public ResponseEntity<ResNotes> saveNote(createNote n) {
        notes note = new notes();
        note.setTitle(n.getTitle());
        note.setContent(n.getContent());
        note.setUser(current());

        nRepo.save(note);

        ResNotes res =  new ResNotes(
                note.getTitle(),
                note.getContent(),
                note.getCreatedAt(),
                note.getUpdatedAt()
            );            

        return ResponseEntity.status(201).body(res);
    }

    public ResNotes updateNotes(Long id, updateNote note) {
        notes n = nRepo.findById(id).orElseThrow(() -> new NoteNotExistsException("A note with this id: " + id + " do not exists."));
        if(!n.getUser().getId().equals(current().getId())){
            throw new UserNotAuthorized("You are not authorized for this action.");
        }
        n.setContent(note.getContent());
        n.setTitle(note.getTitle());
        n.setUpdatedAt(LocalDateTime.now());
        nRepo.save(n);

        ResNotes res =  new ResNotes(
                n.getTitle(),
                n.getContent(),
                n.getCreatedAt(),
                n.getUpdatedAt()
        );            

        return res;
    }

    public void deleteNote(Long id) {
        notes n = nRepo.findById(id).orElseThrow(() -> new NoteNotExistsException("any note with id: " + id + " do not exists."));
        if(n.getUser().getId().equals(current().getId()))
            throw new UserNotAuthorized("You are not authorized for this action.");
        else 
            nRepo.deleteById(id);
    }
    
}