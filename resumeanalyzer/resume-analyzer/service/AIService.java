package com.ai.resumeanalyzer.service;

import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.io.File;

@Service
public class AiService {

    @Autowired
    private RestTemplate restTemplate;

    public String analyzeResume(String filePath) {

        String pythonUrl = "http://127.0.0.1:9000/analyze";

        File file = new File(filePath);

        FileSystemResource resource = new FileSystemResource(file);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("file", resource);
        body.add("job_description", "Looking for Java and Spring Boot developer");

        HttpEntity<MultiValueMap<String, Object>> requestEntity =
                new HttpEntity<>(body, headers);

        ResponseEntity<String> response = restTemplate.exchange(
                pythonUrl,
                HttpMethod.POST,
                requestEntity,
                String.class
        );

        return response.getBody();
    }
}
