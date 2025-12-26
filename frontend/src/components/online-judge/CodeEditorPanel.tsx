import React from 'react';
import Editor from '@monaco-editor/react';
import { Language } from '../../services/onlineJudgeService';
import ActionButton from '../button/ActionButton';

interface CodeEditorPanelProps {
  code: string;
  selectedLanguage: Language | null;
  languages: Language[];
  isRunning: boolean;
  theme: 'light' | 'dark';
  onCodeChange: (value: string) => void;
  onLanguageChange: (languageId: number) => void;
  onRunCode: () => void;
  onSubmitCode: () => void;
}

const CodeEditorPanel: React.FC<CodeEditorPanelProps> = ({
  code,
  selectedLanguage,
  languages,
  isRunning,
  theme,
  onCodeChange,
  onLanguageChange,
  onRunCode,
  onSubmitCode,
}) => {
  return (
    <>
      <div className="editor-header">
        <select
          value={selectedLanguage?.languageId || ''}
          onChange={(e) => onLanguageChange(Number(e.target.value))}
          className="language-selector"
        >
          {languages.map((lang) => (
            <option key={lang.languageId} value={lang.languageId}>
              {lang.languageName}
            </option>
          ))}
        </select>
        <ActionButton
          variant="outlined"
          color="secondary"
          onClick={onRunCode}
          disabled={isRunning}
        >
          {isRunning ? 'Running...' : '▶ Run Code'}
        </ActionButton>
        <ActionButton
          variant="contained"
          color="success"
          onClick={onSubmitCode}
          disabled={isRunning}
        >
          Submit
        </ActionButton>
      </div>

      <div className="code-editor-container">
        <Editor
          height="60vh"
          language={selectedLanguage?.languageCode === 'cpp' ? 'cpp' : selectedLanguage?.languageCode === 'python3' ? 'python' : selectedLanguage?.languageCode}
          value={code}
          onChange={(value) => onCodeChange(value || '')}
          theme={theme === 'dark' ? 'vs-dark' : 'light'}
          options={{
            fontSize: 14,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 4,
            wordWrap: 'on',
          }}
        />
      </div>
    </>
  );
};

export default CodeEditorPanel;
