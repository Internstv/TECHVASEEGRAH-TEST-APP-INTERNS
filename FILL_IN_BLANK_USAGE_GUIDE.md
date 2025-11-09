# Fill-in-Blank Question Feature Usage Guide

This guide explains how to use the new fill-in-blank question feature that has been added to the DailyTest application.

## Prerequisites

1. Make sure the backend server is running on port 5000
2. Ensure you have admin credentials to generate questions
3. Have at least one worker user in the system

## Step-by-Step Usage

### 1. Generate Fill-in-Blank Questions

To generate fill-in-blank questions instead of multiple-choice questions, you need to specify the `questionType` parameter in your request to the question generation API.

**Endpoint**: `POST /api/questions/generate`

**Example Request Body**:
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

**Key Points**:
- Set `questionType` to `"fill-in-blank"` to generate fill-in-blank questions
- If you omit this field or set it to `"mcq"`, multiple-choice questions will be generated
- All other parameters work the same way as before

### 2. Worker Takes a Test

When a worker takes a test that includes fill-in-blank questions:

1. The worker logs in and navigates to the test page
2. Instead of seeing multiple-choice options, they will see a text input field for fill-in-blank questions
3. The worker types their answer into the text field
4. When they submit the test, the system evaluates their answers using case-insensitive text comparison

### 3. View Question Statistics

You can view statistics for different question types using the existing stats endpoint.

**Endpoint**: `GET /api/questions/stats`

This will show statistics for both MCQ and fill-in-blank questions separately.

### 4. Query Specific Question Types

You can query the database for specific question types:

**Endpoint**: `GET /api/questions?questionType=fill-in-blank`

This will return only fill-in-blank questions. Similarly, you can use `questionType=mcq` to get only multiple-choice questions.

## API Response Examples

### Question Generation Response
```json
{
  "message": "Question generation process has been started.",
  "jobId": "unique_job_id"
}
```

### Get Questions for Test (Fill-in-Blank)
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

Note the `questionType` field in both the individual question and the overall response.

## Technical Implementation Details

### Database Structure

The Question model now includes:
- `questionType`: Enum with values `['mcq', 'fill-in-blank']`, default `'mcq'`
- For fill-in-blank questions:
  - `correctAnswer` stores the actual answer text
  - `options` field is not used (will be undefined)
- For MCQ questions:
  - `correctAnswer` stores the index of the correct option
  - `options` field contains the array of choices

### Answer Evaluation

- Fill-in-blank answers are evaluated using case-insensitive text comparison
- Whitespace is trimmed from both the correct answer and the worker's answer before comparison
- MCQ answers continue to be evaluated as before using index matching

### Backward Compatibility

- All existing functionality remains unchanged
- If the `questionType` field is omitted in requests, it defaults to `'mcq'`
- All API responses now include the `questionType` field for clarity

## Testing the Feature

To test the feature:

1. Generate questions with `questionType` set to `"fill-in-blank"`
2. Log in as a worker and start a test
3. Verify that you see text input fields instead of radio buttons
4. Enter answers and submit the test
5. Check that answers are scored correctly

## Troubleshooting

### Common Issues

1. **Question type not recognized**: Make sure you're using exactly `"fill-in-blank"` or `"mcq"` (case-sensitive)
2. **Worker sees MCQ instead of fill-in-blank**: Verify that the `questionType` was set correctly during generation
3. **Answers not scoring correctly**: Check that the correct answer text matches what workers are expected to enter (case-insensitive)

### Getting Help

If you encounter any issues:
1. Check the server logs for error messages
2. Verify that all components have been updated with the new code
3. Ensure the database schema has been updated (no migration is needed as the new fields are optional with defaults)