package com.learnmatrix.onlinejudge.controller;

import com.learnmatrix.dto.ApiResponse;
import com.learnmatrix.onlinejudge.dto.LanguageDto;
import com.learnmatrix.onlinejudge.service.LanguageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/online-judge/languages")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class LanguageController {

    private final LanguageService languageService;

    @GetMapping
    public ResponseEntity<List<LanguageDto>> getAllLanguages() {
        List<LanguageDto> languages = languageService.getAllActiveLanguages();
        return ResponseEntity.ok(languages);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<LanguageDto>> getLanguageById(@PathVariable Integer id) {
        LanguageDto language = languageService.getLanguageById(id);
        return ResponseEntity.ok(ApiResponse.success("Language retrieved successfully", language));
    }
}
