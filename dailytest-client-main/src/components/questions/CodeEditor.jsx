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
    <div className={`rounded-3xl overflow-hidden border-2 border-gray-300 shadow-lg transition-all duration-300 hover:shadow-xl ${className} ${disabled ? 'opacity-70' : ''}`}>
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 px-5 py-3 border-b-2 border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="flex space-x-1.5">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            </div>
            <div className="ml-3 text-sm font-bold text-gray-200 bg-gray-700 px-3 py-1 rounded-lg">
              {language.toUpperCase()} EDITOR
            </div>
          </div>
          {disabled && (
            <div className="text-xs font-bold text-amber-400 bg-amber-900/50 px-2 py-1 rounded">
              READ ONLY
            </div>
          )}
        </div>
      </div>
      <Editor
        value={codeValue}
        onValueChange={handleCodeChange}
        highlight={code => highlight(code, getLanguage(language), language)}
        padding={24}
        style={{
          fontFamily: '"Fira code", "Fira Mono", monospace',
          fontSize: 16,
          minHeight: '300px',
          backgroundColor: '#0f172a',
          color: '#f1f5f9'
        }}
        placeholder={placeholder}
        className="focus:outline-none transition-all duration-300"
        disabled={disabled}
      />
    </div>
  );
};

export default CodeEditor;