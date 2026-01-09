import axios from 'axios';

const API_URL = 'http://localhost:5000/api/v1';

async function verifyIntegrations() {
    try {
        console.log('Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'admin@lms.com', password: 'admin'
        });
        const token = loginRes.data.tokens.accessToken;
        const authHeader = { headers: { Authorization: `Bearer ${token}` } };
        console.log('✅ Logged in');

        // Ensure dummy course exists
        let courseId;
        const coursesRes = await axios.get(`${API_URL}/courses`, authHeader);
        if (coursesRes.data.courses.length > 0) {
            courseId = coursesRes.data.courses[0].id;
        } else {
            const createRes = await axios.post(`${API_URL}/courses`, {
                title: 'Integration Test Course',
                code: 'INT101',
                is_published: true
            }, authHeader);
            // handle different possible response structures
            courseId = createRes.data.course?.id || createRes.data.id;
        }
        console.log(`Using Course ID: ${courseId}`);

        // 1. Configure Zoom (Mock)
        console.log('Configuring Zoom settings...');
        await axios.post(`${API_URL}/integrations/settings`, {
            provider: 'zoom',
            settings: { apiKey: 'mock_key', apiSecret: 'mock_s', accountId: 'mock_a' },
            isActive: true
        }, authHeader);
        console.log('✅ Zoom configured');

        // 2. Configure BBB (Mock)
        console.log('Configuring BBB settings...');
        await axios.post(`${API_URL}/integrations/settings`, {
            provider: 'bbb',
            settings: { url: 'http://mock-bbb.com/api', secret: 'mock_secret' },
            isActive: true
        }, authHeader);
        console.log('✅ BBB configured');

        // 3. Create Zoom Meeting
        console.log('Creating Zoom Meeting...');
        const zoomRes = await axios.post(`${API_URL}/integrations/meetings`, {
            courseId: courseId,
            provider: 'zoom',
            title: 'Zoom Virtual Class',
            startTime: new Date().toISOString(),
            duration: 60
        }, authHeader);

        if (zoomRes.data.meeting.meetingId && zoomRes.data.meeting.meetingId.startsWith('zoom_')) {
            console.log(`✅ Zoom Meeting Created: ${zoomRes.data.meeting.meetingId}`);
        } else {
            console.error('❌ Zoom Meeting Creation mismatch');
        }

        // 4. Create BBB Meeting
        console.log('Creating BBB Meeting...');
        const bbbRes = await axios.post(`${API_URL}/integrations/meetings`, {
            courseId: courseId,
            provider: 'bbb',
            title: 'BBB Virtual Class',
            startTime: new Date().toISOString(),
            duration: 90
        }, authHeader);

        if (bbbRes.data.meeting.meetingId && bbbRes.data.meeting.meetingId.startsWith('bbb_')) {
            console.log(`✅ BBB Meeting Created: ${bbbRes.data.meeting.meetingId}`);
        } else {
            console.error('❌ BBB Meeting Creation mismatch');
        }

    } catch (err: any) {
        console.error('Verification Failed:', err.message);
        if (err.response) {
            console.error('Status:', err.response.status);
            console.error('Data:', err.response.data);
        }
    }
}

verifyIntegrations();
