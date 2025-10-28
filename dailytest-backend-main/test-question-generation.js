require('dotenv').config();
const mongoose = require('mongoose');
const { processQuestionGeneration } = require('./utils/questionProcessor');

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        console.log('Connected to MongoDB');
        
        // Get a worker
        const User = require('./models/User');
        const workers = await User.find({role: 'worker'});
        
        if (workers.length === 0) {
            console.log('No workers found');
            process.exit(1);
        }
        
        const worker = workers[0];
        console.log('Using worker:', worker.name, worker._id);
        
        // Test data
        const testData = {
            workerIds: [worker._id.toString()],
            numQuestions: 2,
            difficulty: 'Medium',
            timeDuration: 60,
            totalTestDuration: 600,
            topicMode: 'common',
            topic: 'JavaScript',
            questionTypes: ['mcq']
        };
        
        console.log('Test data:', JSON.stringify(testData, null, 2));
        
        // Generate questions
        try {
            console.log('Starting question generation...');
            const result = await processQuestionGeneration(testData, 'test-job-id');
            console.log('Generation result:', JSON.stringify(result, null, 2));
        } catch (error) {
            console.error('Generation error:', error);
        }
        
        process.exit(0);
    })
    .catch(err => {
        console.error('Connection error:', err);
        process.exit(1);
    });