package com.ai.resumeanalyzer.controller;


import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ResumeController {

    @GetMapping("/")
    public String home(){
        return "AI Resume Analyzer Backend Running 🚀";
    }
}
