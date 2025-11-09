// Test script to verify code question generation
require('dotenv').config({ path: './dailytest-backend-main/.env' });

const { generateCodeQuestions } = require('./dailytest-backend-main/utils/openai');

async function testCodeGeneration() {
    try {
        console.log('Testing code question generation...');
        
        // Check if DEEPSEEK_API_KEY is available
        if (!process.env.DEEPSEEK_API_KEY) {
            console.log('❌ DEEPSEEK_API_KEY environment variable is not set');
            return;
        }
        
        console.log('DEEPSEEK_API_KEY is available');
        
        // Test with a simple topic
        const topics = ['JavaScript'];
        const numQuestions = 1;
        const difficulty = 'Easy';
        
        console.log(`Generating ${numQuestions} ${difficulty} code question(s) for topic: ${topics[0]}`);
        
        const result = await generateCodeQuestions(topics, numQuestions, difficulty);
        
        console.log('Generation successful!');
        console.log('Result:', JSON.stringify(result, null, 2));
        
        // Check if we got the expected structure
        if (result[topics[0]] && Array.isArray(result[topics[0]]) && result[topics[0]].length > 0) {
            const question = result[topics[0]][0];
            console.log('\nGenerated question details:');
            console.log('- Question Text:', question.questionText);
            console.log('- Code Snippet:', question.codeSnippet);
            console.log('- Solution:', question.solution);
            console.log('- Test Cases:', question.testCases);
            console.log('- Language:', question.language);
            console.log('- Explanation:', question.correctAnswer);
            
            console.log('\n✅ Code question generation is working correctly!');
        } else {
            console.log('❌ Unexpected result structure');
        }
    } catch (error) {
        console.error('❌ Error during code question generation:', error.message);
        console.error('Error stack:', error.stack);
    }
}

// Run the test
testCodeGeneration();