// Script to add a sample fill-in-blank question to the database
const mongoose = require('mongoose');
const Question = require('./models/Question');
const User = require('./models/User');
require('dotenv').config();

// MongoDB connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/dailytest', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

async function addSampleFillInBlankQuestion() {
  try {
    console.log('🔍 Looking for a sample worker to assign the question to...');
    
    // Find a worker user to assign the question to
    const worker = await User.findOne({ role: 'worker' });
    
    if (!worker) {
      console.log('⚠️  No worker found in the database. Creating a sample worker first...');
      
      // Create a sample worker if none exists
      const sampleWorker = new User({
        name: 'Sample Worker',
        email: 'worker@example.com',
        password: 'password123',
        workerId: 'W001',
        role: 'worker'
      });
      
      await sampleWorker.save();
      console.log('✅ Sample worker created:', sampleWorker.name);
    }
    
    // Get a worker (either existing or the one we just created)
    const workerToUse = await User.findOne({ role: 'worker' });
    
    console.log('👤 Worker found:', workerToUse.name);
    
    // Create a sample fill-in-blank question
    const sampleFillInBlankQuestion = new Question({
      worker: workerToUse._id,
      topic: 'Geography',
      questionText: 'The capital of France is _____.',
      questionType: 'fill-in-blank',
      correctAnswer: 'Paris',
      difficulty: 'Medium',
      timeDuration: 15,
      totalTestDuration: 600
    });
    
    console.log('📝 Creating sample fill-in-blank question...');
    console.log('Question:', sampleFillInBlankQuestion.questionText);
    console.log('Correct Answer:', sampleFillInBlankQuestion.correctAnswer);
    
    // Save the question to the database
    const savedQuestion = await sampleFillInBlankQuestion.save();
    
    console.log('✅ Sample fill-in-blank question added successfully!');
    console.log('Question ID:', savedQuestion._id);
    console.log('Question Type:', savedQuestion.questionType);
    
    // Also create a sample MCQ question for comparison
    const sampleMCQQuestion = new Question({
      worker: workerToUse._id,
      topic: 'JavaScript',
      questionText: 'What is the capital of France?',
      questionType: 'mcq',
      options: ['London', 'Berlin', 'Paris', 'Madrid'],
      correctAnswer: 2, // Index of 'Paris' in the options array
      correctOption: 2, // For MCQ questions, we also store correctOption
      difficulty: 'Medium',
      timeDuration: 15,
      totalTestDuration: 600
    });
    
    console.log('\n📝 Creating sample MCQ question for comparison...');
    console.log('Question:', sampleMCQQuestion.questionText);
    console.log('Options:', sampleMCQQuestion.options);
    console.log('Correct Answer Index:', sampleMCQQuestion.correctAnswer);
    
    const savedMCQQuestion = await sampleMCQQuestion.save();
    
    console.log('✅ Sample MCQ question added successfully!');
    console.log('Question ID:', savedMCQQuestion._id);
    console.log('Question Type:', savedMCQQuestion.questionType);
    
    // Verify the questions were saved correctly
    console.log('\n🔍 Verifying saved questions...');
    
    const fillInBlankQuestion = await Question.findById(savedQuestion._id);
    const mcqQuestion = await Question.findById(savedMCQQuestion._id);
    
    console.log('\n✅ Fill-in-blank question verification:');
    console.log('  - Question Text:', fillInBlankQuestion.questionText);
    console.log('  - Question Type:', fillInBlankQuestion.questionType);
    console.log('  - Correct Answer:', fillInBlankQuestion.correctAnswer);
    console.log('  - Options:', fillInBlankQuestion.options);
    
    console.log('\n✅ MCQ question verification:');
    console.log('  - Question Text:', mcqQuestion.questionText);
    console.log('  - Question Type:', mcqQuestion.questionType);
    console.log('  - Options:', mcqQuestion.options);
    console.log('  - Correct Answer Index:', mcqQuestion.correctAnswer);
    console.log('  - Correct Option:', mcqQuestion.correctOption);
    
    console.log('\n🎉 Sample questions added successfully!');
    console.log('You can now test the fill-in-blank question feature with these sample questions.');
    
  } catch (error) {
    console.error('❌ Error adding sample questions:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔒 Database connection closed.');
  }
}

// Run the script
addSampleFillInBlankQuestion();