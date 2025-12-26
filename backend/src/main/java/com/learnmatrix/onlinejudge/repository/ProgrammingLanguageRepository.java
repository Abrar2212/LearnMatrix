package com.learnmatrix.onlinejudge.repository;

import com.learnmatrix.onlinejudge.entity.ProgrammingLanguage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProgrammingLanguageRepository extends JpaRepository<ProgrammingLanguage, Integer> {
    
    List<ProgrammingLanguage> findByIsActive(Boolean isActive);
    
    Optional<ProgrammingLanguage> findByLanguageCode(String languageCode);
}
