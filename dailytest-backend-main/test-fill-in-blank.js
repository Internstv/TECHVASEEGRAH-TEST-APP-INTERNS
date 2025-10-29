const mongoose = require('mongoose');
const Question = require('./models/Question');

// MongoDB connection
mongoose.connect('mongodb://localhost:27017/test-dailytest', {
  // Remove deprecated options
});

async function testFillInBlank() {
  try {
    console.log('Testing fill-in-blank question creation...');
    
    // Create a fill-in-blank question
    const fillInBlankQuestion = new Question({
      worker: new mongoose.Types.ObjectId(),
      topic: 'Geography',
      questionText: 'The capital of France is _____.',
      questionType: 'fill-in-blank',
      correctAnswer: 'Paris',
      difficulty: 'Medium',
      timeDuration: 15,
      totalTestDuration: 600,
    });
    
    const savedFillInBlank = await fillInBlankQuestion.save();
    console.log('Fill-in-blank question saved successfully:');
    console.log(savedFillInBlank.toJSON());
    
    // Create an MCQ question for comparison
    const mcqQuestion = new Question({
      worker: new mongoose.Types.ObjectId(),
      topic: 'JavaScript',
      questionText: 'What is the capital of France?',
      questionType: 'mcq',
      options: ['London', 'Berlin', 'Paris', 'Madrid'],
      correctAnswer: 2, // Paris
      difficulty: 'Medium',
      timeDuration: 15,
      totalTestDuration: 600,
    });
    
    const savedMCQ = await mcqQuestion.save();
    console.log('\nMCQ question saved successfully:');
    console.log(savedMCQ.toJSON());
    
    // Test querying by question type
    const fillInBlankQuestions = await Question.find({ questionType: 'fill-in-blank' });
    console.log('\nFill-in-blank questions found:', fillInBlankQuestions.length);
    
    const mcqQuestions = await Question.find({ questionType: 'mcq' });
    console.log('MCQ questions found:', mcqQuestions.length);
    
    // Clean up
    await Question.deleteMany({ 
      _id: { 
        $in: [savedFillInBlank._id, savedMCQ._id] 
      } 
    });
    
    console.log('\nTest completed successfully!');
  } catch (error) {
    console.error('Test failed:', error);
  } finally {
    await mongoose.connection.close();
  }
}

testFillInBlank();