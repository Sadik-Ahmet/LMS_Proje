const axios = require('axios');

async function testLogin() {
    try {
        console.log('Testing login with admin@lms.com / admin...');
        const response = await axios.post('http://localhost:5000/api/v1/auth/login', {
            email: 'admin@lms.com',
            password: 'admin'
        });
        console.log('✅ Login Successful!');
        console.log('Status:', response.status);
        console.log('User:', response.data.user.email);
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
