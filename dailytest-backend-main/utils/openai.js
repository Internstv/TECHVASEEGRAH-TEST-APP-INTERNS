// backend/utils/openai.js
const OpenAI = require('openai');

// Use DeepSeek API configuration
const openai = new OpenAI({
    apiKey: process.env.DEEPSEEK_API_KEY,
    baseURL: 'https://api.deepseek.com/v1',
});

// Enterprise-scale constants
const MAX_QUESTIONS_PER_BATCH = 30;
const MAX_TOKENS = 4096;
const BATCH_DELAY = 500;
const API_RETRY_DELAY = 2000;
const MAX_API_RETRIES = 3;

class RateLimiter {
    constructor(requestsPerMinute = 20) {
        this.requests = [];
        this.maxRequests = requestsPerMinute;
    }

    async waitIfNeeded() {
        const now = Date.now();
        this.requests = this.requests.filter(time => now - time < 60000);
        if (this.requests.length >= this.maxRequests) {
            const oldestRequest = Math.min(...this.requests);
            const waitTime = 60000 - (now - oldestRequest) + 100;
            if (waitTime > 0) {
                console.log(`[DeepSeek] Waiting ${waitTime}ms to respect rate limits...`);
                await new Promise(resolve => setTimeout(resolve, waitTime));
            }
        }
        this.requests.push(now);
    }
}

const rateLimiter = new RateLimiter(20);

const generateSingleBatch = async (topics, numQuestionsPerTopic, difficulty = 'Medium', questionType = 'mcq', attempt = 1) => {
    await rateLimiter.waitIfNeeded();

    const selectedDifficulty = ['Easy', 'Medium', 'Hard'].includes(difficulty) ? difficulty : 'Medium';

    let prompt = '';
    
    if (questionType === 'fill-in-blank') {
        prompt = `Generate exactly ${numQuestionsPerTopic} unique, high-quality fill-in-the-blank questions for the topic: "${topics[0]}".

        CRITICAL REQUIREMENTS:
        1.  **Your entire response must be a single, valid JSON object, starting with { and ending with }. Do not include any introductory text, explanations, or markdown formatting like \`\`\`json.**
        2.  Each topic must have exactly ${numQuestionsPerTopic} questions.
        3.  Each question needs: "questionText" (containing a blank represented by _____), and "correctAnswer" (the exact text that fills the blank).
        4.  Ensure the blanks are unambiguous and have only one correct answer.
        5.  All questions should be of "${selectedDifficulty}" difficulty.
        
        Response format:
        {
            "${topics[0]}": [
                {
                    "questionText": "The capital of France is _____.",
                    "correctAnswer": "Paris"
                }
            ]
        }`;
    } else if (questionType === 'code') {
        prompt = `Generate exactly ${numQuestionsPerTopic} unique, high-quality programming questions for the topic: "${topics[0]}".

        CRITICAL REQUIREMENTS:
        1.  **Your entire response must be a single, valid JSON object, starting with { and ending with }. Do not include any introductory text, explanations, or markdown formatting like \`\`\`json.**
        2.  Each topic must have exactly ${numQuestionsPerTopic} questions.
        3.  Each question needs: "questionText", "codeSnippet" (starter code for the problem), "solution" (the correct solution code), "testCases" (array of test cases with input and expected output), "language" (programming language), and "correctAnswer" (explanation of the solution).
        4.  All questions should be of "${selectedDifficulty}" difficulty.
        
        Response format:
        {
            "${topics[0]}": [
                {
                    "questionText": "Write a function to reverse a string.",
                    "codeSnippet": "function reverseString(str) {\n  // Your code here\n}",
                    "solution": "function reverseString(str) {\n  return str.split('').reverse().join('');\n}",
                    "testCases": [
                      {"input": "'hello'", "output": "'olleh'"},
                      {"input": "'world'", "output": "'dlrow'"}
                    ],
                    "language": "javascript",
                    "correctAnswer": "The solution uses the split, reverse, and join methods to reverse the string."
                }
            ]
        }`;
    } else {
        // Default MCQ prompt
        prompt = `Generate exactly ${numQuestionsPerTopic} unique, high-quality multiple-choice questions for the topic: "${topics[0]}".

        CRITICAL REQUIREMENTS:
        1.  **Your entire response must be a single, valid JSON object, starting with { and ending with }. Do not include any introductory text, explanations, or markdown formatting like \`\`\`json.**
        2.  Each topic must have exactly ${numQuestionsPerTopic} questions.
        3.  Each question needs: "questionText", "options" (an array of exactly 4 string choices), and "correctAnswer" (the exact text of the correct option).
        4.  The position of the correct answer within the "options" array MUST be randomized.
        5.  All questions should be of "${selectedDifficulty}" difficulty.
        
        Response format:
        {
            "${topics[0]}": [
                {
                    "questionText": "Question text here?",
                    "options": ["Option A", "Option B", "Option C", "Option D"],
                    "correctAnswer": "Option C" 
                }
            ]
        }`;
    }

    let rawResponse = '';
    try {
        console.log(`[DeepSeek] API Call ${attempt} - Generating ${numQuestionsPerTopic} ${questionType} questions for:`, topics);
        
        const response = await openai.chat.completions.create({
            model: "deepseek-chat",
            messages: [
                { 
                    role: "system", 
                    content: "You are a professional question generator. You will only respond with a valid, complete JSON object based on the user's request."
                },
                { role: "user", content: prompt }
            ],
            temperature: 0.7,
            max_tokens: MAX_TOKENS,
        });

        rawResponse = response.choices[0].message.content.trim();
        
        // --- FIXED & IMPROVED JSON PARSING ---
        let jsonString = rawResponse;
        const startIndex = jsonString.indexOf('{');
        const endIndex = jsonString.lastIndexOf('}');

        if (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
            jsonString = jsonString.substring(startIndex, endIndex + 1);
        } else {
             throw new Error("No valid JSON object found in the AI response.");
        }

        const parsedQuestions = JSON.parse(jsonString);
        
        for (const topic of topics) {
            if (!parsedQuestions[topic] || !Array.isArray(parsedQuestions[topic])) {
                throw new Error(`Invalid response structure for topic: ${topic}`);
            }
            for (const question of parsedQuestions[topic]) {
                if (!question.questionText || !question.correctAnswer) {
                    throw new Error(`Invalid question structure in topic: ${topic}`);
                }
                
                // For MCQ, validate options
                if (questionType === 'mcq') {
                    if (!Array.isArray(question.options) || question.options.length !== 4) {
                        throw new Error(`Invalid options structure for MCQ in topic: ${topic}`);
                    }
                    if (!question.options.includes(question.correctAnswer)) {
                        throw new Error(`Correct answer not found in options for topic: ${topic}`);
                    }
                }
                // For code questions, validate required fields
                else if (questionType === 'code') {
                    if (!question.codeSnippet || !question.solution || !Array.isArray(question.testCases)) {
                        throw new Error(`Invalid structure for code question in topic: ${topic}`);
                    }
                }
            }
        }
        
        console.log(`[DeepSeek] ✅ Successfully generated ${questionType} questions for:`, topics);
        return parsedQuestions;

    } catch (error) {
        console.error(`[DeepSeek] ❌ Batch generation failed (attempt ${attempt}):`, error.message);
        console.error("[DeepSeek] Raw problematic response:", rawResponse);
        throw error;
    }
};

const generateMCQQuestions = async (topics, numQuestionsPerTopic, difficulty = 'Medium') => {
    return generateQuestionsByType(topics, numQuestionsPerTopic, difficulty, 'mcq');
};

// New function to generate fill-in-blank questions
const generateFillInBlankQuestions = async (topics, numQuestionsPerTopic, difficulty = 'Medium') => {
    return generateQuestionsByType(topics, numQuestionsPerTopic, difficulty, 'fill-in-blank');
};

// New function to generate code questions
const generateCodeQuestions = async (topics, numQuestionsPerTopic, difficulty = 'Medium') => {
    return generateQuestionsByType(topics, numQuestionsPerTopic, difficulty, 'code');
};

// Generic function to generate questions by type
const generateQuestionsByType = async (topics, numQuestionsPerTopic, difficulty = 'Medium', questionType = 'mcq') => {
    try {
        console.log(`\n[DeepSeek] 🚀 ENTERPRISE GENERATION STARTED`);
        console.log(`[DeepSeek] Topics: ${topics.length}, Questions per topic: ${numQuestionsPerTopic}, Type: ${questionType}`);
        
        const startTime = Date.now();
        const results = {};
        topics.forEach(topic => results[topic] = []);

        for (let topicIndex = 0; topicIndex < topics.length; topicIndex++) {
            const topic = topics[topicIndex];
            console.log(`\n[DeepSeek] 📋 Processing topic ${topicIndex + 1}/${topics.length}: "${topic}"`);
            
            let remaining = numQuestionsPerTopic;
            let batchNumber = 1;
            
            while (remaining > 0) {
                const batchSize = Math.min(remaining, MAX_QUESTIONS_PER_BATCH);
                console.log(`[DeepSeek] 🔄 Batch ${batchNumber} for "${topic}": ${batchSize} questions (${remaining} remaining)`);
                
                let batchSuccess = false;
                let batchAttempt = 1;
                
                while (!batchSuccess && batchAttempt <= MAX_API_RETRIES) {
                    try {
                        const batchResult = await generateSingleBatch([topic], batchSize, difficulty, questionType, batchAttempt);
                        
                        if (batchResult[topic] && Array.isArray(batchResult[topic]) && batchResult[topic].length > 0) {
                            const generatedCount = Math.min(batchResult[topic].length, batchSize);
                            results[topic].push(...batchResult[topic].slice(0, generatedCount));
                            
                            console.log(`[DeepSeek] ✅ Batch ${batchNumber} success: ${generatedCount} questions generated`);
                            remaining -= generatedCount;
                            batchSuccess = true;
                        } else {
                            throw new Error("Empty or invalid batch result");
                        }
                    } catch (batchError) {
                        console.error(`[DeepSeek] ⚠️ Batch ${batchNumber} attempt ${batchAttempt} failed:`, batchError.message);
                        
                        if (batchAttempt < MAX_API_RETRIES) {
                            const retryDelay = API_RETRY_DELAY * batchAttempt;
                            console.log(`[DeepSeek] ⏳ Retrying in ${retryDelay}ms...`);
                            await new Promise(resolve => setTimeout(resolve, retryDelay));
                        } else {
                            console.error(`[DeepSeek] ❌ Batch ${batchNumber} failed after ${MAX_API_RETRIES} attempts, skipping...`);
                            remaining = 0;
                        }
                        batchAttempt++;
                    }
                }
                batchNumber++;
                
                if (remaining > 0 && batchSuccess) {
                    await new Promise(resolve => setTimeout(resolve, BATCH_DELAY));
                }
            }
            
            console.log(`[DeepSeek] 📊 Topic "${topic}" completed: ${results[topic].length}/${numQuestionsPerTopic} questions`);
            
            if (topicIndex < topics.length - 1) {
                await new Promise(resolve => setTimeout(resolve, BATCH_DELAY));
            }
        }
        
        const duration = Math.round((Date.now() - startTime) / 1000);
        
        console.log(`\n[DeepSeek] 🎉 ENTERPRISE GENERATION COMPLETED`);
        console.log(`[DeepSeek] ⏱️ Duration: ${duration} seconds`);
        
        return results;

    } catch (error) {
        console.error("[DeepSeek] 💥 ENTERPRISE GENERATION FAILED:", error.message);
        throw new Error(`Enterprise generation failed: ${error.message}`);
    }
};

module.exports = { 
    generateMCQQuestions,
    generateFillInBlankQuestions,
    generateCodeQuestions
};