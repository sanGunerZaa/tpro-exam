// นำเข้า 
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js";
import { getFirestore, collection, query, where, getDocs, doc, setDoc } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore.js";
import Swal from "https://cdn.jsdelivr.net/npm/sweetalert2@11/+esm";

// กำหนด config firebase
const firebaseConfig ={
    apiKey: "AIzaSyCSwpJDFRvLGBFK-f-T-epL19UwWqH7FJE",
            authDomain: "examsystem-b748c.firebaseapp.com",
            projectId: "examsystem-b748c",
            storageBucket: "examsystem-b748c.appspot.com",
            messagingSenderId: "219015872668",
            appId: "1:219015872668:web:c20a7a3295b7841ae82d59",
            measurementId: "G-BLW5DNG815"
};

// เริ่มต้น firebase app firestore
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// แสดงรอบการสอบหน้าปัจจุบัน
document.addEventListener("DOMContentLoaded", () => {
    const attempt = parseInt(sessionStorage.getItem("attempt") || "0");
    const examAttempt = document.getElementById("examAttempt");
    if (examAttempt) {
        examAttempt.innerText = `คุณกำลังทำการสอบครั้งที่ ${attempt + 1}`;
    }
});

// เฉลยข้อสอบ
const correctAnswers = {
    q1: "ข", q2: "ง", q3: "ก", q4: "ข", q5: "ง",
    q6: "ค", q7: "ก", q8: "ค", q9: "ก", q10: "ก",
    q11: "ง", q12: "ง", q13: "ข", q14: "ก", q15: "ก",
    q16: "ข", q17: "ข", q18: "ข", q19: "ค", q20: "ข",
    q21: "ง", q22: "ค", q23: "ง", q24: "ข", q25: "ก",
};

// การตรวจสอบและส่งออกแบบทดสอบ
document.getElementById("questionsForm").addEventListener("submit", async function (e) {
    e.preventDefault(); 
    let score = 0;
    const totalQuestions = Object.keys(correctAnswers).length;

    // ตรวจสอบว่าทำข้อสอบครบหรือไม่
    for (let i = 1; i <= totalQuestions; i++) {
        const name = `q${i}`;
        const selected = document.querySelector(`input[name="${name}"]:checked`);
        if (!selected) {
            Swal.fire({
                icon: "warning",
                title: "กรุณาทำข้อสอบให้ครบ",
                text: `ข้อ ${i}`
            });
            document.querySelector(`input[name="${name}"]`).scrollIntoView({
                behavior: "smooth"});
                return;
        }
        if (selected.value === correctAnswers[name]) {
            score += 4;     //คะแนนต่อข้อ
        }
    }
    // รอบสอง
    let attempt = parseInt(sessionStorage.getItem("attempt") || "0") + 1;
    sessionStorage.setItem("attempt", attempt.toString());

    //ปรับคะแนนตามรอบ
    let adjustScore = score;
    if (attempt >= 2 && adjustScore > 70) adjustScore = 70;
    const results = adjustScore >= 70 ? "ผ่าน" : "ไม่ผ่าน";

    // ประกาศตัวแปรดึงข้อมูลจาก sessionstore 
    const student_id = sessionStorage.getItem("student_id") || "";
    const fullname = sessionStorage.getItem("fullname") || "";
    const company = sessionStorage.getItem("company") || "";
    const group_name = sessionStorage.getItem("group_name") || "";
    const category_id = sessionStorage.getItem("category_id") || "";
    const category_name = sessionStorage.getItem("category_name") || "";
    const subject_id = sessionStorage.getItem("subject_id") || "";
    const subject_name = sessionStorage.getItem("subject_name") || "";
    const testdate = sessionStorage.getItem("testdate") || "";

    //สร้าง results_id 
    const results_id = `${student_id}_${subject_id}_${testdate}`;

    // ตรวจสอบว่ามีการลงทะเบียนสอบก่อนหน้าหรือยัง
    const resultsQuery = query(
        collection(db, "data_results"),
        where("student_id", "==", student_id),
        where("subject_id", "==", subject_id),
        where("testdate", "==", testdate)
    );

    // ดึงข้อมูลทั้งหมดที่ตรงกับเงื่อนไข
    const snapshot = await getDocs(resultsQuery);

    // ตั้งค่า docId = results_id
    const docId = results_id;

    // สร้างตัวแปรชี้ไปยังตารางที่บันทึกข้อมูล
    const docRef = doc(db, "data_results", docId);

    // เตรียมข้อมูลและ field name ที่จะบรรทึกลงตาราง data_results
    const data = {
        results_id,
        student_id,
        fullname,
        company,
        group_name,
        category_id,
        category_name,
        subject_id,
        subject_name,
        testdate,
        attempt_score1: attempt === 1 ? adjustScore : snapshot.docs[0]?.data().attempt_score1 || "", //
        attempt_score2: attempt === 2 ? adjustScore : snapshot.docs[0]?.data().attempt_score2 || "", //
        attempt_score3: attempt === 3 ? adjustScore : snapshot.docs[0]?.data().attempt_score3 || "", //
        results,
    };

    // บันทึกลง friestone
    await setDoc(doc(db, "data_results", docId), data, { merge: true});

    // แสดงผลลัพธ์
    const remainingAttempts = 3 -attempt;
    const showAndAct = () => {
        if (results === "ผ่าน") {
            Swal.fire({
                title: "ยินดีด้วย",
                text: `คุณได้คะเเนน ${adjustScore} (${results})`,
                icon: "success",
                confirmButtonText: "ตกลง"
            }).then(() => {
                sessionStorage.clear();
                window.location.href = "register.html";
            });

            // หากเป็นการสอบครั้งที่ 3
        } else if (attempt >=3) {
            Swal.fire({
                title: "คุณสอบครบ 3 ครั้ง",
                text: `คุณได้คะแนน ${adjustScore} (${results})`,
                icon: "error",
                confirmButtonText: "ตกลง"

            }).then(() =>{
                sessionStorage.clear();
                window.location.href = "register.html";
            });
        } else {
            Swal.fire({
                title: "ยังไม่ผ่าน",
                text: `คุณได้คะแนน ${adjustScore} (${results})\nเหลือสิทธิ์ ${remainingAttempts} ครั้ง`,
                icon: "warning",
                confirmButtonText: "สอบอีกครั้ง"
            }).then (() =>{
                window.location.reload(); 
            });
        }
    };
    showAndAct();
});
