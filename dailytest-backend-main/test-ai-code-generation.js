const axios = require('axios');

// Test the new AI code question generation feature
const testData = {
  topic: "Array manipulation",
  language: "javascript",
  difficulty: "Medium"
};

console.log('Testing AI code question generation...');
console.log('Request data:', testData);

axios.post('http://localhost:5000/api/questions/generate-code-question', testData)
  .then(response => {
    console.log('Success! Response:', response.data);
    
    if (response.data.success && response.data.question) {
      const question = response.data.question;
      console.log('\n--- Generated Code Question ---');
      console.log('Question:', question.questionText);
      console.log('Language:', question.language);
      console.log('Difficulty:', question.difficulty);
      console.log('\n--- Code Snippet ---');
      console.log(question.codeSnippet);
      console.log('\n--- Solution ---');
      console.log(question.solution);
      console.log('\n--- Test Cases ---');
      console.log(JSON.stringify(question.testCases, null, 2));
    }
  })
  .catch(error => {
    console.error('Error:', error.response ? error.response.data : error.message);
  });