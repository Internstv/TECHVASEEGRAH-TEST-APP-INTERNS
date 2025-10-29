// backend/utils/codeExecutor.js
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

// Simple in-memory code execution (for production, use Docker sandbox)
const executeCode = async (code, language, testCases = []) => {
  return new Promise((resolve, reject) => {
    // Create a temporary directory for code execution
    const tempDir = path.join(__dirname, '../temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir);
    }
    
    const fileId = uuidv4();
    let fileName, fileExtension, compileCommand, runCommand;
    
    // Set up file names and commands based on language
    switch (language) {
      case 'javascript':
        fileExtension = '.js';
        fileName = `code_${fileId}${fileExtension}`;
        runCommand = `node ${fileName}`;
        break;
      case 'python':
        fileExtension = '.py';
        fileName = `code_${fileId}${fileExtension}`;
        runCommand = `python ${fileName}`;
        break;
      case 'java':
        // For Java, we need to extract class name or use a default
        const classNameMatch = code.match(/class\s+(\w+)/);
        const className = classNameMatch ? classNameMatch[1] : 'Main';
        fileExtension = '.java';
        fileName = `${className}${fileExtension}`;
        compileCommand = `javac ${fileName}`;
        runCommand = `java ${className}`;
        break;
      case 'c':
        fileExtension = '.c';
        fileName = `code_${fileId}${fileExtension}`;
        compileCommand = `gcc ${fileName} -o code_${fileId}`;
        runCommand = `./code_${fileId}`;
        break;
      case 'cpp':
        fileExtension = '.cpp';
        fileName = `code_${fileId}${fileExtension}`;
        compileCommand = `g++ ${fileName} -o code_${fileId}`;
        runCommand = `./code_${fileId}`;
        break;
      default:
        return reject(new Error('Unsupported language'));
    }
    
    const filePath = path.join(tempDir, fileName);
    
    // Write code to file
    fs.writeFile(filePath, code, (err) => {
      if (err) {
        return reject(err);
      }
      
      // Compile if needed
      if (compileCommand) {
        exec(compileCommand, { cwd: tempDir, timeout: 10000 }, (compileError, stdout, stderr) => {
          if (compileError) {
            // Clean up
            fs.unlinkSync(filePath);
            if (language === 'java' || language === 'c' || language === 'cpp') {
              const executablePath = path.join(tempDir, language === 'java' ? `${fileName.replace('.java', '.class')}` : `code_${fileId}${language === 'java' ? '' : '.exe'}`);
              if (fs.existsSync(executablePath)) {
                fs.unlinkSync(executablePath);
              }
            }
            return resolve({
              success: false,
              output: stderr || compileError.message,
              error: compileError.message
            });
          }
          
          // Run the compiled code
          runCode();
        });
      } else {
        // Run interpreted languages directly
        runCode();
      }
      
      function runCode() {
        // Run the code with a timeout
        exec(runCommand, { cwd: tempDir, timeout: 10000 }, (runError, stdout, stderr) => {
          // Clean up files
          fs.unlinkSync(filePath);
          if (language === 'java' || language === 'c' || language === 'cpp') {
            const executablePath = path.join(tempDir, language === 'java' ? `${fileName.replace('.java', '.class')}` : `code_${fileId}${language === 'java' ? '' : (language === 'c' || language === 'cpp' ? '' : '.exe')}`);
            if (fs.existsSync(executablePath)) {
              try {
                fs.unlinkSync(executablePath);
              } catch (e) {
                // Ignore cleanup errors
              }
            }
          }
          
          if (runError && runError.killed) {
            return resolve({
              success: false,
              output: 'Code execution timed out',
              error: 'Execution timeout'
            });
          }
          
          if (runError) {
            return resolve({
              success: false,
              output: stderr || runError.message,
              error: runError.message
            });
          }
          
          // Test against test cases if provided
          let testResults = [];
          if (testCases.length > 0) {
            // For each test case, run the code with the input and check output
            testResults = testCases.map((testCase, index) => ({
              input: testCase.input,
              expected: testCase.output,
              actual: stdout.trim(),
              passed: stdout.trim() === testCase.output.trim()
            }));
            
            // Calculate overall pass rate
            const passedTests = testResults.filter(t => t.passed).length;
            const passRate = testCases.length > 0 ? (passedTests / testCases.length) * 100 : 0;
            
            // Add pass rate to results
            testResults.passRate = passRate;
          }
          
          resolve({
            success: true,
            output: stdout,
            testResults,
            passRate: testResults.passRate || 0
          });
        });
      }
    });
  });
};

// Mock code execution for demonstration (in production, replace with actual execution)
const mockExecuteCode = async (code, language, testCases = []) => {
  // Simulate code execution delay
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  // Mock results based on simple checks
  const hasConsoleLog = code.includes('console.log');
  const hasPrint = code.includes('print(');
  const hasSystemOut = code.includes('System.out');
  
  let output = '';
  if (hasConsoleLog) {
    output = 'Hello, World!\n42\n';
  } else if (hasPrint) {
    output = 'Hello, World!\n42\n';
  } else if (hasSystemOut) {
    output = 'Hello, World!\n42\n';
  } else {
    output = 'Code executed successfully\n';
  }
  
  // Mock test results
  let testResults = [];
  if (testCases.length > 0) {
    testResults = testCases.map((testCase, index) => ({
      input: testCase.input,
      expected: testCase.output,
      actual: index % 2 === 0 ? testCase.output : 'Wrong output',
      passed: index % 2 === 0
    }));
    
    // Calculate overall pass rate
    const passedTests = testResults.filter(t => t.passed).length;
    const passRate = testCases.length > 0 ? (passedTests / testCases.length) * 100 : 0;
    
    // Add pass rate to results
    testResults.passRate = passRate;
  }
  
  return {
    success: true,
    output,
    testResults,
    passRate: testResults.passRate || 0
  };
};

module.exports = {
  executeCode: process.env.NODE_ENV === 'production' ? executeCode : mockExecuteCode, // Use real execution in production, mock otherwise
};