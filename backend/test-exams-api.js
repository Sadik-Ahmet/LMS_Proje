const axios = require('axios');

async function testExams() {
    try {
        // 1. Login to get token
        console.log('Logging in...');
        const loginRes = await axios.post('http://localhost:5000/api/v1/auth/login', {
            email: 'student@lms.com',
            password: 'password123'
        });
        const token = loginRes.data.tokens.accessToken;
        console.log('Got token.');

        // 2. Fetch Exams
        console.log('Fetching exams...');
        const examsRes = await axios.get('http://localhost:5000/api/v1/exams', {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('Exams found:', examsRes.data.exams.length);
        examsRes.data.exams.forEach(e => {
            console.log(`- ${e.title} (Active: ${e.is_active})`);
        });

    } catch (error) {
        console.error('Error:', error.response ? error.response.data : error.message);
    }
}

testExams();
