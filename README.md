# 🎓 SmartEval - Secure Proctored Quiz Platform

SmartEval is a high-performance, full-stack examination system designed to ensure academic integrity while providing a seamless user experience. It empowers faculty to manage assessments efficiently and provides students with a secure, NTA-style exam environment.

---

## 🌟 Core Modules & Features

### 👨‍🏫 Faculty Dashboard (Exam Orchestration)

- **Dynamic Quiz Builder**  
  Create quizzes with custom titles, descriptions, and durations.

- **Time-Window Scheduling**  
  Set precise start and end times to control quiz access.

- **Centralized Question Bank**  
  Manage reusable questions for faster exam creation.

- **Live Analytics**  
  Real-time score distribution visualization using Chart.js.

- **Incident Monitoring**  
  Track tab-switching events with proctoring logs.

- **Leaderboard**  
  Auto-generated rankings based on performance.

---

### 🎓 Student Interface (Seamless Experience)

- **Professional Exam UI**  
  NTA-style interface with live timer and question palette.

- **Performance Tracking**  
  View past attempts with percentage scores.

- **Instant Feedback**  
  Get results immediately after submission.

- **Automated Submission**  
  Auto-submit when time expires (fail-safe mechanism).

---

## 🛡️ Smart Proctoring & Security

- **Tab-Switch Detection**  
  Detect and log suspicious behavior in real-time.

- **Strict Access Control**  
  Prevent access to inactive or expired quizzes.

- **JWT Authentication & RBAC**  
  Secure role-based access control for users.

---

## 🛠️ Technical Architecture

| Layer       | Technology |
|------------|------------|
| Frontend   | React.js (Vite), Tailwind CSS, Chart.js, React Router |
| Backend    | Java, Spring Boot, Spring Security, Hibernate/JPA |
| Security   | JSON Web Token (JWT) |
| Database   | MySQL / H2 |
| Tooling    | Maven, Git, Postman |

---

## 🖼️ Screenshots



- Student Dashboard & Analytics
- <img width="1884" height="855" alt="image" src="https://github.com/user-attachments/assets/5fb046f8-bfa7-4d64-bde2-3de4dc003d8e" />
- <img width="1879" height="865" alt="image" src="https://github.com/user-attachments/assets/0c34689a-6306-4a6d-9fa7-bef4f1da3437" />

- Proctored Exam Environment  
- <img width="1915" height="874" alt="image" src="https://github.com/user-attachments/assets/239c8884-5e86-4bc6-99b0-7748fa321311" />

- Faculty Analytics Dashboard  
<img width="1896" height="859" alt="image" src="https://github.com/user-attachments/assets/555064b9-c433-4879-8db2-19a51d26e467" />
<img width="1879" height="861" alt="image" src="https://github.com/user-attachments/assets/26622897-107e-483b-935e-8fe0f8937c9e" />

<img width="1916" height="827" alt="image" src="https://github.com/user-attachments/assets/32c561be-e02b-44d1-8ef9-573cc73968d9" />

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/GopalVar2005/SmartEval.git
cd SmartEval
```

### 2. Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Open the local URL shown in the terminal (typically `http://localhost:5173`).

### 3. Run the backend

```bash
cd ../smarteval
./mvnw spring-boot:run
```

If `./mvnw` is not executable, run:

```bash
chmod +x mvnw
./mvnw spring-boot:run
```

### 4. Default configuration

- Frontend runs on `http://localhost:5173`
- Backend runs on `http://localhost:8080`

Update `smarteval/src/main/resources/application.properties` with your database and JWT settings before running the backend in production.

## 🧩 Project Structure

- `frontend/` — React + Vite user interface
- `smarteval/` — Spring Boot backend service
- `README.md` — project overview and setup instructions
- `.gitignore` — files excluded from Git
- `LICENSE` — open source license

## 📄 Credit

Aditya Maheshwari
GLA University, Mathura

