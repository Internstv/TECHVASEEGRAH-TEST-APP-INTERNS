// backend/utils/questionProcessor.js
const mongoose = require('mongoose');
const Question = require('../models/Question');
const User = require('../models/User');
const LearningTopic = require('../models/LearningTopic');
const { generateMCQQuestions, generateFillInBlankQuestions, generateCodeQuestions } = require('./openai');
const jobManager = require('./jobManager');

const log = {
    info: (message, data = {}) => console.log(`[INFO] ${new Date().toISOString()} - ${message}`, data),
    error: (message, error = {}) => console.error(`[ERROR] ${new Date().toISOString()} - ${message}`, error),
    warn: (message, data = {}) => console.warn(`[WARN] ${new Date().toISOString()} - ${message}`, data)
};

async function runWithConcurrency(tasks, concurrency) {
    const results = [];
    let currentIndex = 0;

    async function worker() {
        while (currentIndex < tasks.length) {
            const taskIndex = currentIndex++;
            if (tasks[taskIndex]) {
                results[taskIndex] = await tasks[taskIndex]();
            }
        }
    }

    const workers = Array(concurrency).fill(null).map(worker);
    await Promise.all(workers);
    return results;
}

const processQuestionGeneration = async (jobData, jobId) => {
    const {
        workerIds,
        numQuestions,
        difficulty,
        timeDuration,
        totalTestDuration,
        topicMode,
        topic: commonTopic,
        individualTopics,
        questionTypes = ['mcq'], // Default to MCQ, but can be multiple types
        questionTypeQuantities, // New field for custom quantities
        questionTypeTimeDurations // New field for custom time durations
    } = jobData;

    log.info('Starting robust, concurrent question generation job:', { 
        numWorkers: workerIds.length, 
        jobId, 
        questionTypes,
        hasCustomQuantities: !!questionTypeQuantities
    });

    const workers = await User.find({ _id: { $in: workerIds } });
    const workerMap = new Map(workers.map(w => [w._id.toString(), w]));
    let workersProcessed = 0;

    const tasks = workerIds.map(workerId => async () => {
        const session = await mongoose.startSession();
        let taskResult;

        try {
            await session.withTransaction(async () => {
                const worker = workerMap.get(workerId);
                if (!worker) {
                    throw new Error('Worker not found in map');
                }

                let topicsToUse = [];
                let rawTopics = [];

                if (topicMode === 'common' && commonTopic) {
                    topicsToUse = commonTopic.split(',').map(t => t.trim()).filter(Boolean);
                } else {
                    rawTopics = (individualTopics && individualTopics[workerId]) || [];
                    
                    if (rawTopics.length === 0) {
                        const dbTopics = await LearningTopic.find({ worker: workerId }).select('topic').lean().session(session);
                        rawTopics = dbTopics.map(t => t.topic);
                    }
                    
                    for (const rawTopic of rawTopics) {
                        if (typeof rawTopic === 'string' && rawTopic.includes(',')) {
                            const splitTopics = rawTopic.split(',').map(t => t.trim()).filter(Boolean);
                            topicsToUse.push(...splitTopics);
                        } else if (rawTopic && typeof rawTopic === 'string') {
                            topicsToUse.push(rawTopic.trim());
                        }
                    }
                    
                    topicsToUse = [...new Set(topicsToUse)].filter(Boolean);
                }

                if (topicsToUse.length === 0) {
                    log.warn(`Skipping ${worker.name}: No topics found.`);
                    taskResult = { workerId, workerName: worker.name, success: false, reason: 'No topics' };
                    return;
                }

                const combinedTopicString = topicsToUse.join(', ');
                let allQuestionsForWorker = [];

                // Handle custom quantities if provided
                if (questionTypeQuantities) {
                    // Generate questions for each type with specified quantities
                    for (const [questionType, quantity] of Object.entries(questionTypeQuantities)) {
                        if (quantity > 0) {
                            // Distribute questions across topics
                            const totalTopics = topicsToUse.length;
                            const baseQuestionsPerTopic = Math.floor(quantity / totalTopics);
                            const remainingQuestions = quantity % totalTopics;
                            
                            for (let j = 0; j < totalTopics; j++) {
                                const currentTopic = topicsToUse[j];
                                const questionsForThisTopic = baseQuestionsPerTopic + (j < remainingQuestions ? 1 : 0);
                                
                                if (questionsForThisTopic > 0) {
                                    try {
                                        // Use the appropriate generator based on question type
                                        let generator;
                                        switch (questionType) {
                                            case 'fill-in-blank':
                                                generator = generateFillInBlankQuestions;
                                                break;
                                            case 'code':
                                                generator = generateCodeQuestions;
                                                break;
                                            default: // mcq
                                                generator = generateMCQQuestions;
                                        }
                                        
                                        const result = await generator([currentTopic], questionsForThisTopic, difficulty);
                                        const generatedQuestions = result[currentTopic] || [];
                                        allQuestionsForWorker.push(...generatedQuestions.slice(0, questionsForThisTopic).map(q => ({
                                            ...q,
                                            questionType
                                        })));
                                    } catch (error) {
                                        log.error(`Failed to generate ${questionType} questions for topic "${currentTopic}":`, error.message);
                                    }
                                }
                            }
                        }
                    }
                } else {
                    // Use the original equal distribution logic
                    const targetQuestions = parseInt(numQuestions);
                    
                    // Calculate questions per type
                    const questionsPerType = Math.floor(targetQuestions / questionTypes.length);
                    const remainingQuestions = targetQuestions % questionTypes.length;
                    
                    // Generate questions for each type
                    for (let i = 0; i < questionTypes.length; i++) {
                        const questionType = questionTypes[i];
                        const questionsForThisType = questionsPerType + (i < remainingQuestions ? 1 : 0);
                        
                        if (questionsForThisType > 0) {
                            // Distribute questions across topics
                            const totalTopics = topicsToUse.length;
                            const baseQuestionsPerTopic = Math.floor(questionsForThisType / totalTopics);
                            const remainingTypeQuestions = questionsForThisType % totalTopics;
                            
                            for (let j = 0; j < totalTopics; j++) {
                                const currentTopic = topicsToUse[j];
                                const questionsForThisTopic = baseQuestionsPerTopic + (j < remainingTypeQuestions ? 1 : 0);
                                
                                if (questionsForThisTopic > 0) {
                                    try {
                                        // Use the appropriate generator based on question type
                                        let generator;
                                        switch (questionType) {
                                            case 'fill-in-blank':
                                                generator = generateFillInBlankQuestions;
                                                break;
                                            case 'code':
                                                generator = generateCodeQuestions;
                                                break;
                                            default: // mcq
                                                generator = generateMCQQuestions;
                                        }
                                        
                                        const result = await generator([currentTopic], questionsForThisTopic, difficulty);
                                        const generatedQuestions = result[currentTopic] || [];
                                        allQuestionsForWorker.push(...generatedQuestions.slice(0, questionsForThisTopic).map(q => ({
                                            ...q,
                                            questionType
                                        })));
                                    } catch (error) {
                                        log.error(`Failed to generate ${questionType} questions for topic "${currentTopic}":`, error.message);
                                    }
                                }
                            }
                        }
                    }
                }

                // Shuffle questions to mix types
                allQuestionsForWorker = allQuestionsForWorker
                    .sort(() => Math.random() - 0.5);

                if (allQuestionsForWorker.length === 0) {
                    taskResult = { workerId, workerName: worker.name, success: false, reason: 'AI failed to generate questions' };
                    return;
                }

                const questionsToSave = allQuestionsForWorker.map(q => {
                    // Get the time duration for this question type, or use the default
                    const questionTimeDuration = questionTypeTimeDurations && questionTypeTimeDurations[q.questionType] 
                        ? questionTypeTimeDurations[q.questionType] 
                        : parseInt(timeDuration);
                    
                    // For fill-in-blank questions
                    if (q.questionType === 'fill-in-blank') {
                        return {
                            worker: worker._id,
                            topic: topicsToUse.join(', '),
                            questionText: q.questionText,
                            questionType: 'fill-in-blank',
                            correctAnswer: q.correctAnswer,
                            difficulty: difficulty,
                            timeDuration: questionTimeDuration,
                            totalTestDuration: parseInt(totalTestDuration)
                        };
                    } 
                    // For code questions
                    else if (q.questionType === 'code') {
                        return {
                            worker: worker._id,
                            topic: topicsToUse.join(', '),
                            questionText: q.questionText,
                            questionType: 'code',
                            codeSnippet: q.codeSnippet,
                            solution: q.solution,
                            testCases: q.testCases,
                            language: q.language,
                            correctAnswer: q.correctAnswer,
                            difficulty: difficulty,
                            timeDuration: questionTimeDuration,
                            totalTestDuration: parseInt(totalTestDuration)
                        };
                    }
                    // For MCQ questions
                    else {
                        const correctOptionIndex = q.options.findIndex(
                            (opt) => String(opt).trim().toLowerCase() === String(q.correctAnswer).trim().toLowerCase()
                        );
                        return {
                            worker: worker._id,
                            topic: topicsToUse.join(', '),
                            questionText: q.questionText,
                            questionType: 'mcq',
                            options: q.options,
                            correctAnswer: correctOptionIndex !== -1 ? correctOptionIndex : 0,
                            difficulty: q.difficulty || difficulty,
                            timeDuration: questionTimeDuration,
                            totalTestDuration: parseInt(totalTestDuration)
                        };
                    }
                }).filter(Boolean);

                if (questionsToSave.length > 0) {
                    await Question.insertMany(questionsToSave, { session });
                    // Mark employee as having generated questions
                    await User.findByIdAndUpdate(worker._id, { hasGeneratedQuestions: true }, { session });
                }

                taskResult = { 
                    workerId, 
                    workerName: worker.name, 
                    success: true, 
                    questionsGenerated: questionsToSave.length,
                    targetQuestions: questionTypeQuantities ? 
                        Object.values(questionTypeQuantities).reduce((sum, qty) => sum + qty, 0) : 
                        parseInt(numQuestions),
                    topics: topicsToUse.join(', '),
                    questionTypes: questionTypeQuantities ? Object.keys(questionTypeQuantities) : questionTypes
                };
            });
        } catch (error) {
            const workerName = workerMap.get(workerId)?.name || 'Unknown';
            log.error(`Transaction failed for worker ${workerName}:`, error.message);
            taskResult = { workerId, workerName, success: false, reason: error.message };
        } finally {
            await session.endSession();
        }
        
        workersProcessed++;
        jobManager.updateJobProgress(jobId, Math.round((workersProcessed / workerIds.length) * 100));
        return taskResult;
    });

    const results = await runWithConcurrency(tasks, 5); // Concurrently process 5 workers at a time

    const successfulWorkers = results.filter(r => r && r.success);
    const failedWorkers = results.filter(r => r && !r.success);
    const totalQuestionsGenerated = successfulWorkers.reduce((sum, r) => sum + r.questionsGenerated, 0);

    const returnValue = {
        success: true,
        results: successfulWorkers,
        failedWorkers,
        totalQuestionsGenerated,
        questionTypes: questionTypeQuantities ? Object.keys(questionTypeQuantities) : questionTypes
    };

    jobManager.completeJob(jobId, returnValue);
    return returnValue;
};

module.exports = { processQuestionGeneration };