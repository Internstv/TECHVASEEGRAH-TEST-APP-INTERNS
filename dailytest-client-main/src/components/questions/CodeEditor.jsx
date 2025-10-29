import React, { useState } from 'react';
import Editor from 'react-simple-code-editor';
import { highlight, languages } from 'prismjs';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-java';
import 'prismjs/components/prism-c';
import 'prismjs/components/prism-cpp';
import 'prismjs/themes/prism.css';

const CodeEditor = ({ 
  code, 
  onChange, 
  language = 'javascript', 
  placeholder = 'Enter your code here...',
  className = '',
  disabled = false
}) => {
  const [codeValue, setCodeValue] = useState(code || '');

  const handleCodeChange = (newCode) => {
    if (disabled) return; // Don't allow changes if disabled
    setCodeValue(newCode);
    if (onChange) {
      onChange(newCode);
    }
  };

  const getLanguage = (lang) => {
    switch (lang) {
      case 'javascript': return languages.js;
      case 'python': return languages.py;
      case 'java': return languages.java;
      case 'c': return languages.c;
      case 'cpp': return languages.cpp;
      default: return languages.js;
    }
  };

  return (
    <div className={`border rounded-lg overflow-hidden ${className} ${disabled ? 'opacity-70' : ''}`}>
      <Editor
        value={codeValue}
        onValueChange={handleCodeChange}
        highlight={code => highlight(code, getLanguage(language), language)}
        padding={15}
        style={{
          fontFamily: '"Fira code", "Fira Mono", monospace',
          fontSize: 14,
          minHeight: '200px',
          backgroundColor: '#f8f9fa'
        }}
        placeholder={placeholder}
        className="focus:outline-none"
        disabled={disabled}
      />
    </div>
  );
};

export default CodeEditor;