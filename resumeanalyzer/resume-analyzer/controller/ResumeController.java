package com.ai.resumeanalyzer.controller;

import com.ai.resumeanalyzer.service.AIService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.FileOutputStream;

@RestController
public class ResumeController {

   @Autowired
private AiService aiService;
 

    @PostMapping("/upload")
public String uploadResume(@RequestParam("file") MultipartFile file) {

    try {

        String path = "uploads/" + file.getOriginalFilename();
        File dest = new File(path);
        file.transferTo(dest);

        return aiService.analyzeResume(dest.getAbsolutePath());

    } catch (Exception e) {
        return "Error: " + e.getMessage();
    }
}

}

