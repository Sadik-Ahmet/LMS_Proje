const fetch = require('node-fetch'); // Assuming node-fetch depends on environemnt or use native fetch in Node 18+

// Using native fetch if available (Node 18+), otherwise need a polyfill or require.
// Since we don't know if node-fetch is installed, let's try to use built-in fetch if Node version supports it, 
// or http module. actually standard 'http' is too verbose.
// Let's assume standard 'fetch' is available or use 'axios' if installed?
// Checking package.json earlier, 'axios' was not there but 'node-fetch' wasn't either.
// Wait, 'express' is there. 'pg' is there.
// Let's use 'http' adapter or just `curl` via exec if this fails.
// Actually Node 20+ has global fetch. The project is Node 20.x (from package.json engines).

const API_URL = 'http://localhost:5000/api/v1';

async function seed() {
    try {
        // 1. Login
        console.log("Logging in...");
        const loginRes = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'admin@test.com', password: 'test123' })
        });

        if (!loginRes.ok) {
            throw new Error(`Login failed: ${loginRes.status} ${loginRes.statusText}`);
        }

        const loginData = await loginRes.json();
        const token = loginData.tokens.accessToken;
        console.log("Login successful, creating exam...");

        // 2. Create Exam
        const examPayload = {
            title: "Comprehensive Programming Exam",
            description: "A sample exam covering multiple question types including coding, short answer, and multiple choice.",
            exam_code: "PROG2024",
            duration_minutes: 90,
            course_id: 1,
            is_active: true,
            questions: [
                {
                    text: "What is the output of console.log(typeof null) in JavaScript?",
                    type: "multiple_choice",
                    options: ["object", "null", "undefined", "string"],
                    correctOption: "object",
                    points: 5
                },
                {
                    text: "Write a function that returns the sum of two numbers.",
                    type: "code",
                    points: 20
                },
                {
                    text: "CSS stands for Cascading Style Sheets.",
                    type: "true_false",
                    options: ["True", "False"],
                    correctOption: "True",
                    points: 5
                },
                {
                    text: "Explain the difference between let and var.",
                    type: "short_answer",
                    points: 10
                },
                {
                    text: "Order the following from smallest to largest unit of memory.",
                    type: "ordering",
                    options: ["Bit", "Byte", "Kilobyte", "Megabyte"],
                    correctOption: "Bit,Byte,Kilobyte,Megabyte",
                    points: 10
                }
            ]
        };

        const createRes = await fetch(`${API_URL}/exams`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(examPayload)
        });

        if (!createRes.ok) {
            const err = await createRes.text();
            throw new Error(`Create Exam failed: ${createRes.status} ${err}`);
        }

        const createData = await createRes.json();
        console.log("Exam Created Successfully:", createData);

    } catch (err) {
        console.error("Seeding failed:", err);
    }
}

seed();
