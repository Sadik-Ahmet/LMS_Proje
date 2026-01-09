curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@test.com\",\"password\":\"test123\"}" \
  -c cookie.txt

curl -X POST http://localhost:5000/api/v1/exams \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $(cat cookie.txt | grep accessToken | awk '{print $NF}')" \
  -b cookie.txt \
  -d '{
    "title": "Comprehensive Programming Exam",
    "description": "A sample exam covering multiple question types including coding, short answer, and multiple choice.",
    "exam_code": "PROG2024",
    "duration_minutes": 90,
    "course_id": 1,
    "is_active": true,
    "questions": [
        {
            "text": "What is the output of console.log(typeof null) in JavaScript?",
            "type": "multiple_choice",
            "options": ["object", "null", "undefined", "string"],
            "correctOption": "object",
            "points": 5
        },
        {
            "text": "Write a function that returns the sum of two numbers.",
            "type": "code",
            "points": 20
        },
        {
            "text": "CSS stands for Cascading Style Sheets.",
            "type": "true_false",
            "options": ["True", "False"],
            "correctOption": "True",
            "points": 5
        },
        {
            "text": "Explain the difference between let and var.",
            "type": "short_answer",
            "points": 10
        },
        {
          "text": "Order the following from smallest to largest unit of memory.",
          "type": "ordering",
          "options": ["Bit", "Byte", "Kilobyte", "Megabyte"],
          "correctOption": "Bit,Byte,Kilobyte,Megabyte",
          "points": 10
        }
    ]
}'
