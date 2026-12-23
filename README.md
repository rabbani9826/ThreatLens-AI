# ThreatLens AI 🔐
### AI-Powered URL Threat Detection and Analysis Platform

ThreatLens AI is a full-stack cybersecurity application designed to analyze URLs and identify potentially malicious or suspicious websites. It combines heuristic-based URL analysis with VirusTotal threat intelligence to provide users with security insights and risk assessments.

## 🌐 Live Demo

- **Frontend:** https://threat-lens-chp29zyle-weatherly.vercel.app/
- **Backend API:** https://threatlens-ai-backend-9atc.onrender.com
- **GitHub Repository:** https://github.com/rabbani9826/ThreatLens-AI

## ✨ Features

- **URL Security Scanning:** Analyze URLs for potentially suspicious patterns.
- **Heuristic Analysis:** Evaluate URLs and generate a risk score from 0 to 100.
- **VirusTotal Integration:** Check URLs against multiple security engines.
- **Risk Classification:** Categorize scan results into Low, Medium, and High risk.
- **User Authentication:** Secure registration and login using JWT authentication.
- **Dashboard:** View scan statistics and security insights.
- **Scan History:** Access previously scanned URLs and their results.
- **Detailed Scan Results:** View risk scores, risk levels, and VirusTotal analysis.
- **PDF Reports:** Generate downloadable PDF reports.
- **Password Management:** Change account passwords through the application.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Backend | Node.js, Express.js |
| Database | PostgreSQL, Neon |
| Authentication | JSON Web Tokens (JWT) |
| Threat Intelligence | VirusTotal API |
| PDF Generation | jsPDF |
| Deployment | Vercel, Render |
| Version Control | Git, GitHub |

## 🏗️ Architecture

```text
                 User
                  |
                  v
          React + Vite Frontend
                (Vercel)
                  |
                  v
           Express REST API
                (Render)
                  |
          +-------+-------+
          |               |
          v               v
    PostgreSQL        VirusTotal
      (Neon)             API
          |               |
          +-------+-------+
                  |
                  v
          Scan Results
                  |
          +-------+-------+
          |               |
          v               v
       Dashboard       Scan History
                          |
                          v
                      PDF Reports
```

## 🚀 Local Installation

### Prerequisites

- Node.js and npm
- PostgreSQL database
- VirusTotal API key
- Git

### 1. Clone the repository

```bash
git clone https://github.com/rabbani9826/ThreatLens-AI.git

cd ThreatLens-AI
```

### 2. Install backend dependencies

From the project root:

```bash
npm install
```

### 3. Configure backend environment variables

Create a `.env` file in the project root (or the location expected by your backend configuration).

```env
PORT=5000

DATABASE_URL=your_postgresql_connection_string
DB_SSL=true

JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=1d

VIRUSTOTAL_API_KEY=your_virustotal_api_key
```

Replace the example values with your own credentials. Never commit your `.env` file to GitHub.

### 4. Start the backend

```bash
npm start
```

The backend will run at:

```text
http://localhost:5000
```

### 5. Install frontend dependencies

Open a new terminal:

```bash
cd frontend
npm install
```

### 6. Configure frontend environment

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 7. Start the frontend

```bash
npm run dev
```

Open the application:

```text
http://localhost:5173
```

## 🔑 Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Backend server port |
| `DATABASE_URL` | PostgreSQL connection string |
| `DB_SSL` | Enables database SSL configuration |
| `JWT_SECRET` | Secret used for JWT authentication |
| `JWT_EXPIRES_IN` | JWT expiration duration |
| `VIRUSTOTAL_API_KEY` | VirusTotal API key |
| `VITE_API_URL` | Backend API base URL for frontend |

**Security:** Keep all API keys, passwords, and secret credentials private. Use environment variables in deployment platforms rather than hardcoding secrets.

## 🔍 Example Scan

**Test URL:** https://example.com

Example result:

| Metric | Result |
|---|---|
| Risk Score | 0/100 |
| Risk Level | Low |
| Malicious | 0 |
| Suspicious | 0 |
| VirusTotal Engines Checked | 93 |
| Analysis Status | Completed |

*Results are illustrative of a particular scan and may change when scanned again.*

## ☁️ Deployment

The application is deployed using:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** Neon PostgreSQL

The frontend communicates with the backend through the `VITE_API_URL` environment variable.

## 📸 Screenshots

Add screenshots of the following application pages to your repository:

1. Login and Registration
2. Dashboard
3. URL Scanner
4. Scan Results
5. Scan History
6. VirusTotal Analysis Details
7. PDF Report

## 🔮 Future Enhancements

- Machine learning-based URL classification.
- Domain reputation and WHOIS analysis.
- Phishing website detection improvements.
- Browser extension integration.
- Advanced threat intelligence and analytics.
- Real-time security notifications.

## 👨‍💻 Developer

**Shaik Rabbani**

B.Tech – Computer Science and Engineering  
Specialization: Cyber Security

GitHub: https://github.com/rabbani9826

## 📄 License

This project is intended for educational and cybersecurity research purposes.

Add an appropriate open-source license if you decide to distribute the project under one.

<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/f624ab64-40b7-4bb9-a17d-c313562ddb24" />
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/fe11ce1f-9caa-4f94-a901-ed9aa88275ee" />

<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/207d05bc-5b09-423c-8b3c-28488cdd3c6b" />

<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/d23d5871-e31b-46da-917f-2fa4b9c18089" />

<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/e384e835-d05b-4673-8bc5-043daf33a0a3" />

<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/634298f2-19c9-4bd9-a0bb-36961345c505" />





