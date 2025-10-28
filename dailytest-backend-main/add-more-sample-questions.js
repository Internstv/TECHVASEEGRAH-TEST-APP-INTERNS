// Script to add more sample fill-in-blank questions to the database
const mongoose = require('mongoose');
const Question = require('./models/Question');
const User = require('./models/User');
require('dotenv').config();

// MongoDB connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/dailytest', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

async function addMoreSampleQuestions() {
  try {
    console.log('🔍 Looking for a worker to assign the questions to...');
    
    // Find a worker user to assign the questions to
    const worker = await User.findOne({ role: 'worker' });
    
    if (!worker) {
      console.log('❌ No worker found in the database. Please run the previous script first.');
      return;
    }
    
    console.log('👤 Worker found:', worker.name);
    
    // Sample fill-in-blank questions on different topics
    const sampleQuestions = [
      {
        worker: worker._id,
        topic: 'Science',
        questionText: 'The chemical symbol for water is _____.',
        questionType: 'fill-in-blank',
        correctAnswer: 'H2O',
        difficulty: 'Easy',
        timeDuration: 15,
        totalTestDuration: 600
      },
      {
        worker: worker._id,
        topic: 'History',
        questionText: 'The first president of the United States was _____.',
        questionType: 'fill-in-blank',
        correctAnswer: 'George Washington',
        difficulty: 'Medium',
        timeDuration: 20,
        totalTestDuration: 600
      },
      {
        worker: worker._id,
        topic: 'Mathematics',
        questionText: 'The value of π (pi) is approximately _____.',
        questionType: 'fill-in-blank',
        correctAnswer: '3.14',
        difficulty: 'Medium',
        timeDuration: 20,
        totalTestDuration: 600
      },
      {
        worker: worker._id,
        topic: 'Literature',
        questionText: 'The author of "Romeo and Juliet" is _____.',
        questionType: 'fill-in-blank',
        correctAnswer: 'William Shakespeare',
        difficulty: 'Medium',
        timeDuration: 20,
        totalTestDuration: 600
      },
      {
        worker: worker._id,
        topic: 'Technology',
        questionText: 'The founder of Microsoft is _____.',
        questionType: 'fill-in-blank',
        correctAnswer: 'Bill Gates',
        difficulty: 'Easy',
        timeDuration: 15,
        totalTestDuration: 600
      }
    ];
    
    console.log(`📝 Creating ${sampleQuestions.length} sample fill-in-blank questions...`);
    
    // Save all questions to the database
    const savedQuestions = [];
    for (const questionData of sampleQuestions) {
      const question = new Question(questionData);
      const savedQuestion = await question.save();
      savedQuestions.push(savedQuestion);
      console.log(`✅ Added question: ${questionData.questionText}`);
    }
    
    console.log(`\n🎉 Successfully added ${savedQuestions.length} sample fill-in-blank questions!`);
    
    // Display summary of added questions
    console.log('\n📋 Summary of added questions:');
    savedQuestions.forEach((q, index) => {
      console.log(`${index + 1}. ${q.topic}: ${q.questionText} (Answer: ${q.correctAnswer})`);
    });
    
    // Verify the questions were saved correctly
    console.log('\n🔍 Verifying saved questions...');
    for (const savedQuestion of savedQuestions) {
      const verifiedQuestion = await Question.findById(savedQuestion._id);
      console.log(`\n✅ Question ${verifiedQuestion.questionText}`);
      console.log(`   - Topic: ${verifiedQuestion.topic}`);
      console.log(`   - Type: ${verifiedQuestion.questionType}`);
      console.log(`   - Answer: ${verifiedQuestion.correctAnswer}`);
      console.log(`   - Difficulty: ${verifiedQuestion.difficulty}`);
    }
    
    console.log('\n🎊 All sample questions have been successfully added to the database!');
    console.log('You can now test the fill-in-blank question feature with these diverse sample questions.');
    
  } catch (error) {
    console.error('❌ Error adding sample questions:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔒 Database connection closed.');
  }
}

// Run the script
addMoreSampleQuestions();