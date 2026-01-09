
import axios from 'axios';
const API_URL = 'http://localhost:5000/api/v1';

async function verifySeb() {
    try {
        // 1. Login
        console.log('Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'admin@lms.com',
            password: 'admin'
        });
        const token = loginRes.data.tokens.accessToken;
        console.log('✅ Logged in');

        // 2. Create a dummy course (if needed) or fetch existing
        // We'll assume we can fetch courses.
        const courseRes = await axios.get(`${API_URL}/courses`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        let courseId;
        if (courseRes.data.courses.length === 0) {
            console.log('Creating dummy course...');
            const createCourseRes = await axios.post(`${API_URL}/courses`, {
                code: 'SEB101',
                title: 'SEB Test Course',
                is_published: true
            }, { headers: { Authorization: `Bearer ${token}` } });
            courseId = createCourseRes.data.message.match(/ID: (\d+)/)?.[1] || createCourseRes.data.course?.id;
            // The controller response format might differ, assuming typical ID return
            if (!courseId) {
                // If ID not returned clearly, re-fetch
                const refresh = await axios.get(`${API_URL}/courses`, { headers: { Authorization: `Bearer ${token}` } });
                courseId = refresh.data.courses[0].id;
            }
        } else {
            courseId = courseRes.data.courses[0].id;
        }
        console.log(`Using Course ID: ${courseId}`);

        // 3. Create a Dummy Exam
        console.log('Creating dummy exam...');
        const examRes = await axios.post(`${API_URL}/courses/${courseId}/quizzes`, {
            title: 'SEB Protected Exam',
            description: 'SEB Test Description',
            examCode: `SEB_TEST_${Date.now()}` // Unique code
        }, { headers: { Authorization: `Bearer ${token}` } });

        const examId = examRes.data.exam.id;
        console.log(`Created Exam ID: ${examId}`);

        // 4. Download Config
        console.log('Downloading SEB Config...');
        const configRes = await axios.get(`${API_URL}/seb/config/${examId}`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        if (configRes.headers['content-type'].includes('application/seb') && configRes.data.includes('<?xml')) {
            console.log('✅ SEB Config downloaded and looks like XML');
        } else {
            console.error('❌ SEB Config download failed or invalid format');
        }

        // 5. Test Access WITHOUT Header
        console.log('Testing access WITHOUT SEB header...');
        try {
            await axios.post(`${API_URL}/quizzes/${examId}/start`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.error('❌ Endpoint allowed access without SEB header!');
        } catch (err: any) {
            if (err.response?.status === 403) {
                console.log('✅ Access blocked as expected (403)');
            } else {
                console.error(`❌ Unexpected status: ${err.response?.status}`);
            }
        }

        // 6. Test Access WITH Header
        console.log('Testing access WITH SEB header...');
        try {
            await axios.post(`${API_URL}/quizzes/${examId}/start`, {}, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'X-SafeExamBrowser-RequestHash': 'dummy_hash_for_stage_1'
                }
            });
            // It might fail with logic error (e.g., questions not found) but NOT 403
            console.log('✅ Application accepted the request (Did not return 403)');
        } catch (err: any) {
            if (err.response?.status === 403) {
                console.error('❌ Endpoint blocked access EVEN WITH SEB header!');
            } else {
                console.log(`✅ Passed SEB check (Backend returned ${err.response?.status}, which means it processed the middleware)`);
            }
        }

    } catch (error: any) {
        console.error('Verification failed:', error.message);
        if (error.response) console.error('Response:', error.response.data);
    }
}

verifySeb();
