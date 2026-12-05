package com.hamel.notes.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;


@Controller 
public class frontController {

    @GetMapping("/")
    public String serveDashboardOnRoot() {
        return "redirect:/dashboard.html";
    }
    
}
