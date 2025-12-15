// -------------------------
// ระบบสร้างคิวอัตโนมัติ (เก็บใน localStorage)
// -------------------------
function getQueueNumber() {
  let current = localStorage.getItem("queue_number");
  if (!current) current = 0;
  current = Number(current) + 1;
  localStorage.setItem("queue_number", current);
  return current;
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('bookingForm');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('name').value.trim();
      const date = document.getElementById('date').value;
      const time = document.getElementById('time').value;
      const guests = document.getElementById('guests').value;
      const phone = document.getElementById('phone').value.trim();

      // คำนวณคิว
      const queue = getQueueNumber();

      // -------------------------------
      // ส่งข้อมูลเข้า Google Sheet
      // -------------------------------
      fetch("https://script.google.com/macros/s/AKfycbyBpLqNN9utIRqbgVI-1rsJcnsY2QTZGBY8k7hcmmzrbQVzlD9PmHpzXRCe548DHdJ9/exec", {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: name,
          date: date,
          time: time,
          guests: guests,
          phone: phone,
          queue: queue
        })
      });

      // ---------------------------------------------
      // ไปหน้าแสดงผล comfirmation.html พร้อมข้อมูล
      // ---------------------------------------------
      const params = new URLSearchParams({
        name: name,
        date: date,
        time: time,
        guests: guests,
        phone: phone,
        queue: queue
      });

      window.location.href = "comfirmation.html?" + params.toString();
    });
  }
});

// ฟังก์ชันป้องกัน XSS เบื้องต้น
function escapeHtml(unsafe) {
  return unsafe
    .replaceAll('&', "&amp;")
    .replaceAll('<', "&lt;")
    .replaceAll('>', "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// ===== ระบบสมัคร / เข้าสู่ระบบ =====
document.addEventListener("DOMContentLoaded", () => {
  // สมัครสมาชิก
  const registerForm = document.getElementById("registerForm");
  if (registerForm) {
    registerForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const username = document.getElementById("username").value.trim();
      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value;
      if (!username || !email || !password) {
        alert("กรุณากรอกข้อมูลให้ครบ");
        return;
      }

      const users = JSON.parse(localStorage.getItem("users") || "[]");
      if (users.find(u => u.username === username)) {
        alert("ชื่อผู้ใช้นี้มีอยู่แล้ว");
        return;
      }

      users.push({ username, email, password });
      localStorage.setItem("users", JSON.stringify(users));
      alert("สมัครสมาชิกสำเร็จ! โปรดเข้าสู่ระบบ");
      window.location.href = "login.html";
    });
  }

  // เข้าสู่ระบบ
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const username = document.getElementById("loginUsername").value.trim();
      const password = document.getElementById("loginPassword").value;
      const users = JSON.parse(localStorage.getItem("users") || "[]");
      const user = users.find(u => u.username === username && u.password === password);
      if (!user) {
        alert("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
        return;
      }
      localStorage.setItem("currentUser", JSON.stringify(user));
      alert(`ยินดีต้อนรับ ${user.username}`);
      window.location.href = "booking.html";
    });
  }

  // ป้องกันไม่ให้เข้า booking.html ถ้ายังไม่ล็อกอิน
  if (window.location.pathname.includes("booking.html")) {
    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
    if (!currentUser) {
      alert("กรุณาเข้าสู่ระบบก่อนจองโต๊ะ");
      window.location.href = "login.html";
    }
  }
});
// ===== Review Slider =====
document.addEventListener('DOMContentLoaded', () => {
  const slider = document.getElementById("reviewSlider");
  const dotsContainer = document.getElementById("reviewDots");
  const slides = document.querySelectorAll(".review-slide");

  let currentIndex = 0;

  // สร้างจุด (dots)
  slides.forEach((_, i) => {
    const dot = document.createElement("div");
    dot.classList.add("review-dot");
    if (i === 0) dot.classList.add("active");

    dot.addEventListener("click", () => {
      currentIndex = i;
      updateSlider();
    });

    dotsContainer.appendChild(dot);
  });

  const dots = document.querySelectorAll(".review-dot");

  function updateSlider() {
    slider.scrollTo({
      left: currentIndex * slider.clientWidth,
      behavior: "smooth"
    });

    dots.forEach(dot => dot.classList.remove("active"));
    dots[currentIndex].classList.add("active");
  }

  // เลื่อนอัตโนมัติทุก 4 วินาที
  setInterval(() => {
    currentIndex = (currentIndex + 1) % slides.length;
    updateSlider();
  }, 4000);
});
// ===== Arrow Buttons for Review Slider =====
document.addEventListener('DOMContentLoaded', () => {
  const slider = document.getElementById("reviewSlider");
  const slides = document.querySelectorAll(".review-slide");

  let currentIndex = 0;

  const prevBtn = document.getElementById("reviewPrev");
  const nextBtn = document.getElementById("reviewNext");

  function updateSlider() {
    slider.scrollTo({
      left: currentIndex * slider.clientWidth,
      behavior: "smooth"
    });

    document.querySelectorAll(".review-dot").forEach(dot => dot.classList.remove("active"));
    document.querySelectorAll(".review-dot")[currentIndex].classList.add("active");
  }

  prevBtn.addEventListener("click", () => {
    currentIndex = (currentIndex - 1 + slides.length) % slides.length;
    updateSlider();
  });

  nextBtn.addEventListener("click", () => {
    currentIndex = (currentIndex + 1) % slides.length;
    updateSlider();
  });
});
