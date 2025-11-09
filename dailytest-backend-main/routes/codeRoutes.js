// backend/routes/codeRoutes.js
const express = require('express');
const router = express.Router();
const { executeCode } = require('../utils/codeExecutor');

// @desc    Execute code with test cases
// @route   POST /api/code/execute
// @access  Private/Worker
router.post('/execute', async (req, res) => {
  try {
    const { code, language, testCases } = req.body;
    
    if (!code || !language) {
      return res.status(400).json({ 
        success: false, 
        message: 'Code and language are required' 
      });
    }
    
    // Validate language
    const supportedLanguages = ['javascript', 'python', 'java', 'c', 'cpp'];
    if (!supportedLanguages.includes(language)) {
      return res.status(400).json({ 
        success: false, 
        message: `Unsupported language. Supported languages: ${supportedLanguages.join(', ')}` 
      });
    }
    
    // Log execution attempt
    console.log(`Executing ${language} code for worker`);
    
    // Execute code
    const result = await executeCode(code, language, testCases);
    
    // Log successful execution
    console.log(`Code execution completed successfully for ${language}`);
    
    res.status(200).json({
      success: true,
      output: result.output,
      testResults: result.testResults,
      passRate: result.passRate
    });
  } catch (error) {
    console.error('Code execution error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during code execution',
      error: error.message 
    });
  }
});

module.exports = router;