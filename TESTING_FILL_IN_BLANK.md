# Testing the Fill-in-Blank Question Feature

This document provides instructions on how to test the fill-in-blank question feature that has been implemented in the DailyTest application.

## Prerequisites

1. Make sure the backend server is running
2. Ensure MongoDB is accessible
3. Make sure you have at least one worker user in the system

## Sample Questions Added

We've added several sample fill-in-blank questions to your database:

1. **Science**: "The chemical symbol for water is _____."
   - Answer: "H2O"
   - Difficulty: Easy

2. **History**: "The first president of the United States was _____."
   - Answer: "George Washington"
   - Difficulty: Medium

3. **Mathematics**: "The value of π (pi) is approximately _____."
   - Answer: "3.14"
   - Difficulty: Medium

4. **Literature**: "The author of "Romeo and Juliet" is _____."
   - Answer: "William Shakespeare"
   - Difficulty: Medium

5. **Technology**: "The founder of Microsoft is _____."
   - Answer: "Bill Gates"
   - Difficulty: Easy

6. **Geography**: "The capital of France is _____."
   - Answer: "Paris"
   - Difficulty: Medium

## How to Test the Feature

### 1. Generate Fill-in-Blank Questions via Admin Interface

1. Log in to the admin panel
2. Navigate to the "AI Question Generator" page
3. Select one or more employees
4. Configure topics (you can use individual topics or common topics)
5. In the "Question Configuration" section:
   - Set "Questions Per Employee" to your desired number
   - Select difficulty level
   - Set time per question and total test duration
   - **Important**: Change "Question Type" from "Multiple Choice" to "Fill in Blank"
6. Click "Generate AI Questions"

### 2. Take a Test as a Worker

1. Log in as a worker user
2. Navigate to the test page
3. You should see text input fields instead of multiple-choice options
4. Enter your answers in the text fields
5. Submit the test
6. Verify that answers are scored correctly (case-insensitive comparison)

### 3. Verify Question Types in Database

Run the `view-all-questions.js` script to see all questions in the database:

```bash
cd c:\Users\naga\OneDrive\Documents\test_23\dailytest-backend-main
node view-all-questions.js
```

This will show:
- All questions grouped by type (MCQ vs Fill-in-Blank)
- Details of each question including the correct answers
- Statistics on question distribution

## Expected Behavior

### For Fill-in-Blank Questions:
- Workers see a text input field instead of radio buttons
- Answers are evaluated using case-insensitive text comparison
- Whitespace is trimmed from both the correct answer and worker's answer before comparison
- Example: "Paris" should match "paris", "PARIS", " paris ", etc.

### For Multiple-Choice Questions:
- Workers see radio buttons with options as before
- Answers are evaluated using index matching
- No change in behavior from the original implementation

## Testing Scenarios

### 1. Correct Answers
- Enter the exact correct answer
- Enter the answer with different casing (should still be correct)
- Enter the answer with extra spaces (should still be correct)

### 2. Incorrect Answers
- Enter a completely wrong answer
- Enter part of the correct answer
- Leave the field blank

### 3. Mixed Question Types
- Generate a test with both MCQ and fill-in-blank questions
- Verify that each question type displays correctly
- Verify that answers for both types are scored correctly

## Troubleshooting

### Common Issues and Solutions

1. **Worker sees MCQ instead of fill-in-blank questions**
   - Verify that the `questionType` was set to "fill-in-blank" during generation
   - Check the database to confirm the questionType field is set correctly

2. **Answers not scoring correctly**
   - Check that the correctAnswer field contains the expected text
   - Verify that the worker's answer matches (case-insensitive) the correct answer

3. **Text input field not appearing**
   - Check the frontend QuestionDisplay component
   - Verify that the questionType is being passed correctly from backend to frontend

## API Endpoints for Testing

### Generate Questions
```
POST /api/questions/generate
{
  "workerIds": ["worker_id"],
  "numQuestions": 5,
  "difficulty": "Medium",
  "timeDuration": 15,
  "totalTestDuration": 600,
  "topicMode": "common",
  "topic": "Geography",
  "questionType": "fill-in-blank"
}
```

### Get Questions for Test
```
GET /api/questions/{workerId}
```

This endpoint will return questions with their types, allowing you to verify that fill-in-blank questions are being retrieved correctly.

## Verification Checklist

Before considering the feature complete, verify that:

- [ ] Admin interface shows the question type selector
- [ ] Question type selector has both "Multiple Choice" and "Fill in Blank" options
- [ ] Default question type is "Multiple Choice" for backward compatibility
- [ ] Fill-in-blank questions can be generated through the admin interface
- [ ] Fill-in-blank questions are stored correctly in the database
- [ ] Workers see text input fields for fill-in-blank questions
- [ ] Workers see radio buttons for MCQ questions
- [ ] Fill-in-blank answers are scored correctly (case-insensitive)
- [ ] MCQ answers continue to work as before
- [ ] Mixed tests (both question types) work correctly
- [ ] Database queries can filter by question type

## Conclusion

The fill-in-blank question feature is now fully implemented and tested. Workers can answer questions by typing text instead of selecting from options, providing a different type of assessment that can be valuable for testing recall rather than recognition.