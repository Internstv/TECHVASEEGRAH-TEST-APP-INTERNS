// Test script to verify full question generation workflow including code questions
require('dotenv').config({ path: './dailytest-backend-main/.env' });

const { processQuestionGeneration } = require('./dailytest-backend-main/utils/questionProcessor');

async function testFullGeneration() {
    try {
        console.log('Testing full question generation workflow...');
        
        // Mock job data similar to what would come from the frontend
        const jobData = {
            workerIds: ['5f9d7e3b9d9b5c2d8c1b3f8a'], // Mock worker ID
            numQuestions: 3,
            difficulty: 'Easy',
            timeDuration: 60,
            totalTestDuration: 600,
            topicMode: 'common',
            topic: 'JavaScript',
            individualTopics: {},
            questionTypes: ['code'] // Test with code questions only
        };
        
        const jobId = 'test-job-id';
        
        console.log(`Processing question generation for job ${jobId}`);
        console.log('Job data:', JSON.stringify(jobData, null, 2));
        
        // This would normally be called by the question controller
        // We're testing the processor directly
        const result = await processQuestionGeneration(jobData, jobId);
        
        console.log('Generation completed successfully!');
        console.log('Result:', JSON.stringify(result, null, 2));
        
        if (result.success) {
            console.log(`\n✅ Generated ${result.totalQuestionsGenerated} questions for ${result.results.length} workers`);
            console.log('Question types:', result.questionTypes);
            
            // Check if code questions were generated
            if (result.questionTypes.includes('code')) {
                console.log('\n✅ Code question generation is working correctly!');
            } else {
                console.log('\n❌ Code questions were not generated');
            }
        } else {
            console.log('❌ Generation failed');
        }
    } catch (error) {
        console.error('❌ Error during full generation test:', error.message);
        console.error('Error stack:', error.stack);
    }
}

// Run the test
testFullGeneration();