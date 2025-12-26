import { useState, useEffect } from 'react';
import { onlineJudgeService, Language } from '../services/onlineJudgeService';

const CODE_TEMPLATES: Record<string, string> = {
  java: `import java.util.*;
import java.io.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // Your code here
        
        sc.close();
    }
}`,
  cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    // Your code here
    
    return 0;
}`,
  c: `#include <stdio.h>
#include <stdlib.h>

int main() {
    // Your code here
    
    return 0;
}`,
  python3: `# Read input
# Your code here

# Print output
`,
};

export const useCodeEditor = () => {
  const [languages, setLanguages] = useState<Language[]>([]);
  const [selectedLanguage, setSelectedLanguage] = useState<Language | null>(null);
  const [code, setCode] = useState('');

  useEffect(() => {
    const fetchLanguages = async () => {
      try {
        const data = await onlineJudgeService.getLanguages();
        setLanguages(data);
        if (data.length > 0) {
          setSelectedLanguage(data[0]);
          const template = CODE_TEMPLATES[data[0].languageCode] || '';
          setCode(template);
        }
      } catch (error) {
        console.error('Error fetching languages:', error);
      }
    };

    fetchLanguages();
  }, []);

  const handleLanguageChange = (languageId: number) => {
    const language = languages.find((l) => l.languageId === languageId);
    if (language) {
      setSelectedLanguage(language);
      const template = CODE_TEMPLATES[language.languageCode] || '';
      setCode(template);
    }
  };

  return {
    languages,
    selectedLanguage,
    code,
    setCode,
    handleLanguageChange,
  };
};
