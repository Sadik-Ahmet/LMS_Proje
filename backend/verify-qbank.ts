import axios from 'axios';

const API_URL = 'http://localhost:5000/api/v1';

async function verifyQuestionBank() {
    try {
        // 1. Login
        console.log('Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'admin@lms.com',
            password: 'admin'
        });
        const token = loginRes.data.tokens.accessToken;
        console.log('✅ Logged in');

        // 2. Create Question Bank
        console.log('Creating Question Bank...');
        const bankRes = await axios.post(`${API_URL}/question-banks`, {
            title: 'Mathematics 101 Pool',
            description: 'Core math questions for exams'
        }, { headers: { Authorization: `Bearer ${token}` } });

        const bankId = bankRes.data.bank.id;
        console.log(`✅ Question Bank Created (ID: ${bankId})`);

        // 3. Add Multiple Choice Question
        console.log('Adding Multiple Choice Question...');
        await axios.post(`${API_URL}/question-banks/${bankId}/questions`, {
            type: 'multiple_choice',
            difficulty_level: 'easy',
            text: 'What is 2 + 2?',
            points_default: 5,
            options: [
                { content: '3', isCorrect: false },
                { content: '4', isCorrect: true },
                { content: '5', isCorrect: false }
            ]
        }, { headers: { Authorization: `Bearer ${token}` } });
        console.log('✅ Multiple Choice Question Added');

        // 4. Add Matching Question
        console.log('Adding Matching Question...');
        await axios.post(`${API_URL}/question-banks/${bankId}/questions`, {
            type: 'matching',
            difficulty_level: 'medium',
            text: 'Match the capital with the country',
            points_default: 10,
            options: [
                { content: 'France', matchContent: 'Paris', isCorrect: true },
                { content: 'Germany', matchContent: 'Berlin', isCorrect: true },
                { content: 'Turkey', matchContent: 'Ankara', isCorrect: true }
            ]
        }, { headers: { Authorization: `Bearer ${token}` } });
        console.log('✅ Matching Question Added');

        // 5. Fetch Questions
        console.log('Fetching questions from bank...');
        const questionsRes = await axios.get(`${API_URL}/question-banks/${bankId}/questions`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log(`✅ Fetched ${questionsRes.data.questions.length} questions`);
        if (questionsRes.data.questions.length >= 2) {
            console.log('✅ Verification Passed');
        } else {
            console.error('❌ Expected at least 2 questions');
        }

    } catch (error: any) {
        console.error('Verification failed:', error.message);
        if (error.response) console.error('Response:', error.response.data);
    }
}

verifyQuestionBank();
