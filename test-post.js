async function testStudentAPI() {

    const response = await fetch("http://localhost:3000/api/students", {
        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            username: "student01",
            password: "123456",
            student_name: "Ali",
            roll_number: "101",
            class_id: 1
        })
    });

    const data = await response.json();

    console.log(data);
}

testStudentAPI();