const axios = require('axios');

const testData = {
    workerIds: ["68ea67ee335a53c0cb4dc478"],
    numQuestions: 2,
    difficulty: "Medium",
    timeDuration: 60,
    totalTestDuration: 600,
    topicMode: "common",
    topic: "JavaScript",
    questionTypes: ["mcq"]
};

console.log('Sending request with data:', JSON.stringify(testData, null, 2));

axios.post('http://localhost:5000/api/questions/generate', testData)
    .then(response => {
        console.log('Response:', response.data);
    })
    .catch(error => {
        console.error('Error:', error.response ? error.response.data : error.message);
    });