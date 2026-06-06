# Cryptic Hunt Game 🧩🏆

Welcome to the **Cryptic Hunt Game**, a full-stack web application designed for running online cryptic hunts, puzzle events, or treasure hunts. The game features multiple interactive mini-games, user authentication with college email verification, dynamic seed-based question assignment, and a live real-time leaderboard.

---

## 🎮 Game Architecture & Mini-Games

Each user registers and logs in with their college email address (restricted to `@nith.ac.in`). Once authenticated, they can participate in five unique games:

1. **Dots Riddle Game 🟣**
   - A grid of interactive dots where players connect coordinates based on a riddle.
   - Solved states, coordinate patterns, and hints are verified by the backend.

2. **Caesar Cipher Decryption 🔐**
   - Decrypt messages encrypted via Caesar Cipher with dynamic shift values.
   - Questions are randomly selected and assigned based on the player's unique email seed.

3. **Memory Grid Game 🧠**
   - A classic card-matching memory grid game.
   - Scoring is based on speed, accuracy, and completeness.

4. **Word Scramble Game 🔀**
   - A word-unscrambling game. Players are given scrambled letter combinations and must guess the original word.

5. **Secret Puzzle Game 🗝️**
   - A chain-based treasure hunt. Players solve clues sequentially, unlocking subsequent steps until the chain is complete.

---

## ⚙️ Core Technical Features

* **Deterministic Seed-Based Question Assignment**: To ensure fairness and uniqueness, questions for the Scramble and Cipher games are shuffled and assigned using a seed derived from the user's email. This guarantees every user gets a unique set of questions while keeping the assignment persistent across sessions.
* **REST API & JSON Database**: Powered by an Express.js server, data is persisted locally in the `database/` directory using JSON files (`config.json`, `leaderboard.json`, `users.json`).
* **Live Leaderboard**: Tracks player scores across all sub-games, combining them into a master leaderboard sorted in real time.
* **Admin Controls**: System status (e.g. active game hours/status messages) can be configured dynamically via `database/config.json`.

---

## 📁 Repository Structure

```text
Ojas/
├── backend/
│   ├── database/ (Created dynamically / configured locally)
│   ├── gamesData.js (Questions, ciphers, ciphers list, secret chains)
│   ├── server.js (Express API endpoints, auth middleware, verification logic)
│   ├── package.json
│   └── ...
├── database/
│   ├── config.json (Game status config)
│   ├── leaderboard.json (Top player scores cache)
│   └── users.json (Local registered user credentials & progress)
├── frontend/
│   ├── src/ (React components: Leaderboard, Auth, Game panels, etc.)
│   ├── public/
│   ├── package.json
│   └── ...
└── package.json (Root configuration)
```

---

## 🚀 Setup & Installation

### Prerequisites
* **Node.js** (v16+)
* **npm**

### Backend Setup
1. Navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   ```
   The backend will run on `http://localhost:5000`.

### Frontend Setup
1. Navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure the API URL in `.env`:
   ```env
   REACT_APP_API_URL=http://localhost:5000
   VITE_API_URL=http://localhost:5000
   ```
4. Start the frontend development server:
   ```bash
   npm start
   ```
   The React app will open on `http://localhost:3000`.

---

## 🔒 Security & Best Practices
* User password hashing is done using SHA-256 with user-specific salting.
* Session authorization tokens are refreshed per login and sent via custom headers (`x-auth-token`).
* User registration database (`database/users.json`) is gitignored by default to prevent privacy leaks of email addresses and password hashes.
