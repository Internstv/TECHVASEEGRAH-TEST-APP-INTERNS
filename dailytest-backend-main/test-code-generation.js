const axios = require('axios');

// Get worker ID first
axios.get('http://localhost:5000/api/workers')
  .then(response => {
    const workers = response.data;
    if (workers.length === 0) {
      console.log('No workers found in the database');
      return;
    }
    
    const workerId = workers[0]._id;
    console.log('Using worker ID:', workerId);
    
    // Test code question generation
    const testData = {
      workerIds: [workerId],
      numQuestions: 2,
      difficulty: "Medium",
      timeDuration: 60,
      totalTestDuration: 600,
      topicMode: "common",
      topic: "JavaScript",
      questionTypes: ["code"]  // Changed to code questions
    };
    
    console.log('Sending code question generation request...');
    return axios.post('http://localhost:5000/api/questions/generate', testData);
  })
  .then(response => {
    if (response) {
      console.log('Generation response:', response.data);
      
      // If we got a jobId, let's check the status
      if (response.data.jobId) {
        console.log('Checking job status...');
        setTimeout(() => {
          checkJobStatus(response.data.jobId);
        }, 3000);
      }
    }
  })
  .catch(error => {
    console.error('Error:', error.response ? error.response.data : error.message);
  });

function checkJobStatus(jobId) {
  axios.get(`http://localhost:5000/api/jobs/status/${jobId}`)
    .then(response => {
      console.log('Job status:', response.data);
      
      // If completed, check the generated questions
      if (response.data.state === 'completed') {
        checkGeneratedQuestions();
      }
    })
    .catch(error => {
      console.error('Error checking job status:', error.response ? error.response.data : error.message);
    });
}

function checkGeneratedQuestions() {
  axios.get('http://localhost:5000/api/questions')
    .then(response => {
      const codeQuestions = response.data.questions.filter(q => q.questionType === 'code');
      console.log('Latest code questions:', codeQuestions.slice(0, 3));
    })
    .catch(error => {
      console.error('Error fetching questions:', error.response ? error.response.data : error.message);
    });
}