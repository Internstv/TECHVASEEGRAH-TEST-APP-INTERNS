const axios = require('axios');

// Test the new custom quantities feature
axios.get('http://localhost:5000/api/workers')
  .then(response => {
    const workers = response.data;
    if (workers.length === 0) {
      console.log('No workers found in the database');
      return;
    }
    
    const workerId = workers[0]._id;
    console.log('Using worker ID:', workerId);
    
    // Test with custom quantities
    const testData = {
      workerIds: [workerId],
      difficulty: "Medium",
      timeDuration: 60,
      totalTestDuration: 600,
      topicMode: "common",
      topic: "JavaScript",
      individualTopics: {},
      questionTypeQuantities: {
        "mcq": 3,
        "fill-in-blank": 2,
        "code": 1
      }
    };
    
    console.log('Sending generation request with custom quantities...');
    return axios.post('http://localhost:5000/api/questions/generate', testData);
  })
  .then(response => {
    if (response) {
      console.log('Generation response:', response.data);
      
      // If we got a jobId, let's check the status
      if (response.data.jobId) {
        console.log('Checking job status...');
        // Check status periodically
        const checkStatus = () => {
          axios.get(`http://localhost:5000/api/jobs/status/${response.data.jobId}`)
            .then(statusResponse => {
              console.log('Job status:', statusResponse.data);
              
              if (statusResponse.data.state === 'completed') {
                console.log('Job completed successfully!');
                checkGeneratedQuestions();
              } else if (statusResponse.data.state === 'failed') {
                console.log('Job failed:', statusResponse.data.reason);
              } else {
                // Job still in progress, check again in 2 seconds
                setTimeout(checkStatus, 2000);
              }
            })
            .catch(error => {
              console.error('Error checking job status:', error.response ? error.response.data : error.message);
            });
        };
        
        // Start checking status
        setTimeout(checkStatus, 3000);
      }
    }
  })
  .catch(error => {
    console.error('Error:', error.response ? error.response.data : error.message);
  });

function checkGeneratedQuestions() {
  axios.get('http://localhost:5000/api/questions')
    .then(response => {
      const questions = response.data.questions;
      const questionTypeCounts = {};
      
      questions.forEach(q => {
        questionTypeCounts[q.questionType] = (questionTypeCounts[q.questionType] || 0) + 1;
      });
      
      console.log('Question type distribution:', questionTypeCounts);
      console.log('Total questions:', questions.length);
      
      // Show some sample questions
      console.log('\nSample questions:');
      questions.slice(0, 3).forEach((q, index) => {
        console.log(`${index + 1}. [${q.questionType}] ${q.questionText}`);
      });
    })
    .catch(error => {
      console.error('Error fetching questions:', error.response ? error.response.data : error.message);
    });
}