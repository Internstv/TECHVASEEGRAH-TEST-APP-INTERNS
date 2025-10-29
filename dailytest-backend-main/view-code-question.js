require('dotenv').config();
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        const Question = require('./models/Question');
        const question = await Question.findOne({ questionType: 'code' }).sort({ createdAt: -1 });
        
        if (question) {
            console.log('=== CODE QUESTION DETAILS ===');
            console.log('Question Text:', question.questionText);
            console.log('Topic:', question.topic);
            console.log('Language:', question.language);
            console.log('Difficulty:', question.difficulty);
            console.log('\n--- CODE SNIPPET ---');
            console.log(question.codeSnippet);
            console.log('\n--- SOLUTION ---');
            console.log(question.solution);
            console.log('\n--- TEST CASES ---');
            console.log(JSON.stringify(question.testCases, null, 2));
            console.log('\n--- EXPLANATION ---');
            console.log(question.correctAnswer);
        } else {
            console.log('No code questions found');
        }
        
        process.exit(0);
    })
    .catch(err => {
        console.error('Error:', err);
        process.exit(1);
    });