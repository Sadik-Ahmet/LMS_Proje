const axios = require('axios');

async function testLogin() {
    try {
        console.log('Testing login with student@lms.com / password123...');
        const response = await axios.post('http://localhost:5000/api/v1/auth/login', {
            email: 'student@lms.com',
            password: 'password123'
        });

        console.log('✅ Login Successful!');
        console.log('Status:', response.status);
        console.log('User:', response.data.user.email);
        console.log('Token:', response.data.tokens.accessToken ? 'Received' : 'Missing');
    } catch (error) {
        console.error('❌ Login Failed!');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        } else {
            console.error('Error:', error.message);
        }
    }
}

testLogin();
