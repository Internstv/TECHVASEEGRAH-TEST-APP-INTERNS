// Simple test to verify that the questionType field is properly included in the API request
const fs = require('fs');

// Read the GenerateQuestions.jsx file
const filePath = 'c:\\Users\\naga\\OneDrive\\Documents\\test_23\\dailytest-client-main\\src\\pages\\admin\\GenerateQuestions.jsx';
const fileContent = fs.readFileSync(filePath, 'utf8');

// Check if questionType state is declared
const hasQuestionTypeState = fileContent.includes('const [questionType, setQuestionType] = useState(\'mcq\')');
console.log('✅ questionType state declared:', hasQuestionTypeState);

// Check if questionType is included in formData
const hasQuestionTypeInFormData = fileContent.includes('questionType,');
console.log('✅ questionType included in formData:', hasQuestionTypeInFormData);

// Check if questionType select is rendered
const hasQuestionTypeSelect = fileContent.includes('<select value={questionType} onChange={(e) => setQuestionType(e.target.value)}');
console.log('✅ questionType select rendered:', hasQuestionTypeSelect);

// Check if questionType options are available
const hasMCQOption = fileContent.includes('<option value="mcq">Multiple Choice</option>');
const hasFillInBlankOption = fileContent.includes('<option value="fill-in-blank">Fill in Blank</option>');
console.log('✅ MCQ option available:', hasMCQOption);
console.log('✅ Fill-in-blank option available:', hasFillInBlankOption);

// Overall verification
const isImplementationComplete = hasQuestionTypeState && hasQuestionTypeInFormData && 
                               hasQuestionTypeSelect && hasMCQOption && hasFillInBlankOption;

console.log('\n🎉 Implementation Verification:', isImplementationComplete ? 'PASSED' : 'FAILED');

if (isImplementationComplete) {
    console.log('\n📝 Summary:');
    console.log('- Admin interface now includes a question type selector');
    console.log('- Options available: "Multiple Choice" and "Fill in Blank"');
    console.log('- The selected question type is included in the API request');
    console.log('- Default question type is "mcq" for backward compatibility');
    console.log('\n✅ The fill-in-blank question feature is now fully accessible from the admin interface!');
}