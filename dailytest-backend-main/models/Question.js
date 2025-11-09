// backend/models/Question.js
const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
    // Remove the `department` field
    worker: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    topic: { type: String, required: true },
    questionText: { type: String, required: true },
    // Add questionType field to distinguish between MCQ and fill-in-blank
    questionType: { 
        type: String, 
        enum: ['mcq', 'fill-in-blank', 'code'], 
        default: 'mcq',
        required: true 
    },
    options: [{ type: String }], // Optional for fill-in-blank
    correctAnswer: { type: String, required: true }, // For fill-in-blank, this will be the actual answer text
    correctOption: { type: Number }, // Only for MCQ questions
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
    timeDuration: { type: Number, default: 15 }, // Time per question in seconds
    totalTestDuration: { type: Number, default: 600 }, // Total test duration in seconds
    // Code question specific fields
    codeSnippet: { type: String },
    solution: { type: String },
    testCases: [{
        input: { type: String },
        output: { type: String }
    }],
    language: { type: String, default: 'javascript' }
}, { timestamps: true });

module.exports = mongoose.model('Question', questionSchema);