import axios from 'axios';

const API_URL = 'http://localhost:5000/api/v1';

async function verifyModules() {
    try {
        console.log('Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'admin@lms.com', password: 'admin'
        });
        const token = loginRes.data.tokens.accessToken;
        const authHeader = { headers: { Authorization: `Bearer ${token}` } };
        console.log('✅ Logged in');

        // Get course ID
        const coursesRes = await axios.get(`${API_URL}/courses`, authHeader);
        if (coursesRes.data.courses.length === 0) { console.error('No courses found'); return; }
        const courseId = coursesRes.data.courses[0].id;
        console.log(`Using Course ID: ${courseId}`);

        // 1. Create Module 1
        console.log('Creating Module 1...');
        const mod1 = await axios.post(`${API_URL}/courses/${courseId}/modules`, {
            title: 'Intro Module', description: 'Basics'
        }, authHeader);
        const mod1Id = mod1.data.module.id;
        console.log(`✅ Module 1 created: ${mod1Id} (Order: ${mod1.data.module.order_index})`);

        // 2. Create Module 2
        console.log('Creating Module 2...');
        const mod2 = await axios.post(`${API_URL}/courses/${courseId}/modules`, {
            title: 'Advanced Module', description: 'Deep dive'
        }, authHeader);
        const mod2Id = mod2.data.module.id;
        console.log(`✅ Module 2 created: ${mod2Id} (Order: ${mod2.data.module.order_index})`);

        // 3. Create Lesson in Module 1
        console.log('Creating Lesson...');
        const lesson = await axios.post(`${API_URL}/modules/${mod1Id}/lessons`, {
            title: 'Welcome Video', content: 'Hello', videoUrl: 'https://youtube.com/...'
        }, authHeader);
        const lessonId = lesson.data.lesson.id;
        console.log(`✅ Lesson created: ${lessonId}`);

        // 4. Reorder Modules (Swap)
        console.log('Reordering Modules (Swap)...');
        await axios.put(`${API_URL}/courses/${courseId}/modules/reorder`, {
            moduleIds: [mod2Id, mod1Id]
        }, authHeader);
        console.log('✅ Modules reordered');

        // Check verification (optional, can check DB or GET modules if implemented)
        console.log('✅ Verification Script Finished');

    } catch (err: any) {
        console.error('Failed:', err.message);
        if (err.response) console.error(err.response.data);
    }
}
verifyModules();
