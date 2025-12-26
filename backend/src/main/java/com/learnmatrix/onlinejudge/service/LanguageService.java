package com.learnmatrix.onlinejudge.service;

import com.learnmatrix.onlinejudge.dto.LanguageDto;
import com.learnmatrix.onlinejudge.entity.ProgrammingLanguage;
import com.learnmatrix.onlinejudge.repository.ProgrammingLanguageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LanguageService {

    private final ProgrammingLanguageRepository languageRepository;

    public List<LanguageDto> getAllActiveLanguages() {
        return languageRepository.findByIsActive(true).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public LanguageDto getLanguageById(Integer id) {
        ProgrammingLanguage language = languageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Language not found"));
        return convertToDto(language);
    }

    private LanguageDto convertToDto(ProgrammingLanguage language) {
        LanguageDto dto = new LanguageDto();
        dto.setLanguageId(language.getLanguageId());
        dto.setLanguageName(language.getLanguageName());
        dto.setLanguageCode(language.getLanguageCode());
        dto.setVersion(language.getVersion());
        dto.setTimeLimit(language.getTimeLimit());
        dto.setMemoryLimit(language.getMemoryLimit());
        dto.setIsActive(language.getIsActive());
        return dto;
    }
}
