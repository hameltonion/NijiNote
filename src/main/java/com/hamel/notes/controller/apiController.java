package com.hamel.notes.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.hamel.notes.dto.ResNotes;
import com.hamel.notes.dto.createNote;
import com.hamel.notes.dto.regResMsg;
import com.hamel.notes.dto.updateNote;
import com.hamel.notes.dto.userRegisterInput;
import com.hamel.notes.service.notesService;
import com.hamel.notes.service.regService;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PutMapping;


@RestController 
@RequestMapping("/api")
public class apiController {

    private final regService regSrvice;
    private final notesService nService;

    public apiController(regService regSrvice, notesService nService) {
        this.regSrvice = regSrvice;
        this.nService = nService;
    }

    @GetMapping("/csrf")
    public CsrfToken gCsrfToken(CsrfToken csrf){
        return csrf;
    }

    @PostMapping("/auth/register")
    public ResponseEntity<regResMsg> createUser(
        @RequestBody @Valid userRegisterInput user
    ) {
        return regSrvice.createUser(user);
    }

    @GetMapping("/notes")
    public List<ResNotes> getNotes() {
        return nService.getNotes();
    }

    @PostMapping("/notes")
    public ResponseEntity<ResNotes> saveNote(@RequestBody @Valid createNote n) {
        return nService.saveNote(n);
    }

    @PutMapping("/notes/{id}")
    public ResNotes updateNotes(@PathVariable Long id, @RequestBody updateNote note) {
        return nService.updateNotes(id, note);        
    }

    @DeleteMapping("/notes/{id}")
    public ResponseEntity<?> deleteNotes(@PathVariable Long id){
        nService.deleteNote(id);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }
    
}
