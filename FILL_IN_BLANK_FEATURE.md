# Fill-in-Blank Question Feature

This document explains how to use the new fill-in-blank question feature that has been added to the DailyTest application.

## Overview

The fill-in-blank question feature allows administrators to generate and workers to answer questions where they must fill in a blank with the correct answer, rather than selecting from multiple choices.

## Backend Changes

### 1. Question Model

The [Question model](./dailytest-backend-main/models/Question.js) has been updated to support two question types:
- `mcq` (Multiple Choice Questions) - the original question type
- `fill-in-blank` - the new question type

Key changes:
- Added a `questionType` field with enum values `['mcq', 'fill-in-blank']` and default value `'mcq'`
- For fill-in-blank questions, the `correctAnswer` field stores the actual answer text rather than an index
- For fill-in-blank questions, the `options` field is not used
- Added a `correctOption` field specifically for MCQ questions to store the correct answer index

### 2. OpenAI Utility

The [OpenAI utility](./dailytest-backend-main/utils/openai.js) has been updated to:
- Support generation of fill-in-blank questions with a new prompt format
- Include a new `generateFillInBlankQuestions` function
- Update the existing `generateMCQQuestions` function to work with the new structure

### 3. Question Processor

The [question processor](./dailytest-backend-main/utils/questionProcessor.js) has been updated to:
- Handle both MCQ and fill-in-blank question types during generation
- Save questions with the appropriate fields based on their type

### 4. Question Controller

The [question controller](./dailytest-backend-main/controllers/questionController.js) has been updated to:
- Validate the new `questionType` field in requests
- Support both question types in all operations (creation, retrieval, updating, etc.)
- Include question type information in API responses

### 5. Validation Schema

The [validation schema](./dailytest-backend-main/validation/questionSchemas.js) has been updated to:
- Include validation for the new `questionType` field
- Ensure only valid question types (`mcq` or `fill-in-blank`) are accepted

### 6. Test Controller

The [test controller](./dailytest-backend-main/controllers/testController.js) has been updated to:
- Properly evaluate fill-in-blank answers using case-insensitive text comparison
- Handle both question types in test submission and scoring

## Frontend Changes

### 1. Question Display Component

The [QuestionDisplay component](./dailytest-client-main/src/components/worker/QuestionDisplay.jsx) has been updated to:
- Render fill-in-blank questions with a text input field instead of radio buttons
- Handle both question types appropriately
- Accept new props for managing fill-in-blank answers

### 2. Worker Test Page

The [WorkerTestPage](./dailytest-client-main/src/pages/worker/WorkerTestPage.jsx) has been updated to:
- Manage state for fill-in-blank answers
- Handle submission of fill-in-blank answers
- Pass the necessary props to the QuestionDisplay component

## How to Generate Fill-in-Blank Questions

To generate fill-in-blank questions instead of MCQ questions, include the `questionType` field in the request body when calling the question generation API:

```json
{
  "workerIds": ["worker_id_1", "worker_id_2"],
  "numQuestions": 5,
  "timeDuration": 15,
  "totalTestDuration": 600,
  "difficulty": "Medium",
  "topicMode": "common",
  "topic": "Geography",
  "questionType": "fill-in-blank"
}
```

If the `questionType` field is omitted, it defaults to `mcq` for backward compatibility.

## Testing the Implementation

To test the fill-in-blank question feature:

1. Generate questions with `questionType` set to `fill-in-blank`
2. Log in as a worker and start a test
3. Answer the fill-in-blank questions
4. Submit the test and verify that answers are scored correctly

## Database Queries

You can query for specific question types using MongoDB queries:

```javascript
// Find all fill-in-blank questions
Question.find({ questionType: 'fill-in-blank' });

// Find all MCQ questions
Question.find({ questionType: 'mcq' });

// Find all questions for a specific worker, grouped by question type
Question.aggregate([
  { $match: { worker: workerId } },
  { $group: { _id: '$questionType', count: { $sum: 1 } } }
]);
```

## API Endpoints

All existing API endpoints continue to work with both question types. The responses now include a `questionType` field to indicate the type of each question.

Example response:
```json
{
  "testAttemptId": "attempt_id",
  "questions": [
    {
      "_id": "question_id",
      "questionText": "The capital of France is _____.",
      "options": null,
      "correctOption": "Paris",
      "timeDuration": 15,
      "questionType": "fill-in-blank"
    }
  ],
  "currentQuestionIndex": 0,
  "questionStartTime": "2023-01-01T00:00:00.000Z",
  "durationPerQuestion": 15,
  "totalTestDuration": 600,
  "testStartTime": "2023-01-01T00:00:00.000Z",
  "status": "in-progress",
  "latestTopic": "Geography",
  "isDefaultTopic": false,
  "questionType": "fill-in-blank"
}
```