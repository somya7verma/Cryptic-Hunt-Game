const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = 5000;
const DATA_FILE = process.env.DATABASE_PATH || path.join(__dirname, "..", "database", "leaderboard.json");
const USERS_FILE = path.join(__dirname, "..", "database", "users.json");
const CONFIG_FILE = path.join(__dirname, "..", "database", "config.json");

app.use(cors());
app.use(express.json());

// ─── Game Active Status ───

function readConfig() {
  try {
    const raw = fs.readFileSync(CONFIG_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return { isGameActive: false, activeMessage: "The game is currently not active." };
  }
}

app.get("/api/config", (req, res) => {
  const config = readConfig();
  res.json(config);
});

// ─── Helpers ───

function readData() {
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return { scores: [] };
  }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
}

function readUsers() {
  try {
    const raw = fs.readFileSync(USERS_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return { users: [] };
  }
}

function writeUsers(data) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(data, null, 2), "utf-8");
}

function hashPassword(password) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

function generateToken() {
  return crypto.randomBytes(32).toString("hex");
}

// Seeded random number generator (deterministic per user)
function seededRandom(seed) {
  let s = 0;
  for (let i = 0; i < seed.length; i++) {
    s = ((s << 5) - s + seed.charCodeAt(i)) | 0;
  }
  return function () {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Shuffle array with seed
function seededShuffle(arr, seed) {
  const rng = seededRandom(seed);
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Auth middleware
function authMiddleware(req, res, next) {
  const token = req.headers["x-auth-token"];
  if (!token) return res.status(401).json({ error: "Authentication required" });

  const data = readUsers();
  const user = data.users.find((u) => u.token === token);
  if (!user) return res.status(401).json({ error: "Invalid or expired token" });

  req.user = user;
  next();
}

// ─── Auth Endpoints ───

app.post("/api/auth/register", (req, res) => {
  const { email, password, username } = req.body;

  if (!email || !password || !username) {
    return res.status(400).json({ error: "Email, password, and display name are required." });
  }

  // Validate @nith.ac.in domain
  const emailLower = email.trim().toLowerCase();
  if (!emailLower.endsWith("@nith.ac.in")) {
    return res.status(400).json({ error: "Only @nith.ac.in college emails are allowed." });
  }

  // Basic email format check
  const emailRegex = /^[a-zA-Z0-9._-]+@nith\.ac\.in$/;
  if (!emailRegex.test(emailLower)) {
    return res.status(400).json({ error: "Invalid email format." });
  }

  if (password.length < 4) {
    return res.status(400).json({ error: "Password must be at least 4 characters." });
  }

  const displayName = username.trim();
  if (displayName.length < 2 || displayName.length > 20) {
    return res.status(400).json({ error: "Display name must be 2-20 characters." });
  }

  const data = readUsers();
  const existing = data.users.find(
    (u) => u.email.toLowerCase() === emailLower
  );
  if (existing) {
    return res.status(409).json({ error: "This email is already registered." });
  }

  // Check if display name is already taken
  const existingName = data.users.find(
    (u) => u.username.toLowerCase() === displayName.toLowerCase()
  );
  if (existingName) {
    return res.status(409).json({ error: "This display name is already taken." });
  }

  const token = generateToken();
  const user = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    email: emailLower,
    username: displayName,
    password: hashPassword(password),
    token,
    createdAt: new Date().toISOString(),
    progress: {
      dots: { completed: false, score: 0, attempts: 0 },
      cipher: { completed: false, score: 0, currentRound: 0, correctCount: 0, assignedIds: [] },
      memory: { completed: false, score: 0 },
      scramble: { completed: false, score: 0, currentIndex: 0, correctCount: 0, assignedIds: [] },
      secret: { completed: false, score: 0, chainId: null, currentStep: 0 },
    },
    totalScore: 0,
  };

  // Assign random questions to this user
  const { WORD_BANK, CIPHER_MESSAGES, SECRET_PUZZLE_CHAINS } = require("./gamesData");

  // Seed shuffle based on email for consistent assignment
  const scrambleIds = seededShuffle(
    WORD_BANK.map((w) => w.id),
    emailLower + "_scramble"
  ).slice(0, 10);
  user.progress.scramble.assignedIds = scrambleIds;

  const cipherIds = seededShuffle(
    CIPHER_MESSAGES.map((c) => c.id),
    emailLower + "_cipher"
  ).slice(0, 7);
  user.progress.cipher.assignedIds = cipherIds;

  // Assign a random chain for secret puzzle
  const chainIndex = Math.abs(emailLower.split("").reduce((a, c) => a + c.charCodeAt(0), 0)) % SECRET_PUZZLE_CHAINS.length;
  user.progress.secret.chainId = SECRET_PUZZLE_CHAINS[chainIndex].id;

  data.users.push(user);
  writeUsers(data);

  res.status(201).json({
    token,
    username: user.username,
    email: user.email,
    progress: user.progress,
    totalScore: user.totalScore,
  });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const emailLower = email.trim().toLowerCase();

  const data = readUsers();
  const user = data.users.find(
    (u) => u.email === emailLower
  );

  if (!user || user.password !== hashPassword(password)) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  // Refresh token
  user.token = generateToken();
  writeUsers(data);

  res.json({
    token: user.token,
    username: user.username,
    email: user.email,
    progress: user.progress,
    totalScore: user.totalScore,
  });
});

// Get current user info
app.get("/api/auth/me", authMiddleware, (req, res) => {
  res.json({
    username: req.user.username,
    progress: req.user.progress,
    totalScore: req.user.totalScore,
  });
});

// ─── Winner Endpoint ───

app.get("/api/winner", (req, res) => {
  const usersData = readUsers();
  if (!usersData.users || usersData.users.length === 0) {
    return res.status(404).json({ error: "No users found" });
  }
  const winner = usersData.users.reduce((best, u) =>
    (u.totalScore || 0) > (best.totalScore || 0) ? u : best
  );
  res.json({
    username: winner.username,
    email: winner.email,
    score: winner.totalScore || 0,
  });
});

// ─── Leaderboard Endpoints ───

app.get("/api/leaderboard", (req, res) => {
  const usersData = readUsers();
  const formattedScores = usersData.users
    .map((u) => ({
      id: u.id,
      playerName: u.username,
      game: "Total Combined Score",
      score: u.totalScore || 0,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 200);

  res.json(formattedScores);
});

app.get("/api/leaderboard/:game", (req, res) => {
  const game = req.params.game;
  const usersData = readUsers();
  const formattedScores = usersData.users
    .filter((u) => u.progress[game] !== undefined)
    .map((u) => ({
      id: u.id,
      playerName: u.username,
      game: game,
      score: (u.progress[game] && u.progress[game].score) || 0,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 200);

  res.json(formattedScores);
});

app.post("/api/leaderboard", authMiddleware, (req, res) => {
  const { game, score, time } = req.body;

  if (!game || score === undefined) {
    return res.status(400).json({ error: "game and score are required." });
  }

  // Update user total score
  const usersData = readUsers();
  const user = usersData.users.find((u) => u.id === req.user.id);
  
  if (user) {
    if (user.progress[game]) {
      user.progress[game].score = Math.max(user.progress[game].score || 0, Math.round(score));
    }
    user.totalScore = ["dots", "cipher", "memory", "scramble", "secret"].reduce(
      (sum, g) => sum + (user.progress[g]?.score || 0),
      0
    );
    writeUsers(usersData);
  }

  res.status(201).json({ success: true, newScore: Math.round(score) });
});


// ─── Game Endpoints ───
const { WORD_BANK, CIPHER_MESSAGES, PATTERNS, SECRET_PUZZLE_CHAINS } = require("./gamesData");

function scrambleWord(word) {
  const letters = word.split("");
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  if (letters.join("") === word) {
    [letters[0], letters[letters.length - 1]] = [letters[letters.length - 1], letters[0]];
  }
  return letters.join("");
}

function caesarEncrypt(text, shift) {
  return text
    .split("")
    .map((ch) => {
      if (ch >= "A" && ch <= "Z") {
        return String.fromCharCode(((ch.charCodeAt(0) - 65 + shift) % 26) + 65);
      }
      return ch;
    })
    .join("");
}

// Scramble Game - returns user's assigned questions
app.get("/api/scramble", authMiddleware, (req, res) => {
  const assignedIds = req.user.progress.scramble.assignedIds;
  const userWords = WORD_BANK.filter((w) => assignedIds.includes(w.id));

  const questions = userWords.map((w) => ({
    id: w.id,
    scrambled: scrambleWord(w.word),
  }));
  res.json(questions);
});

app.post("/api/scramble/verify", authMiddleware, (req, res) => {
  const { id, guess } = req.body;
  const wordObj = WORD_BANK.find((w) => w.id === id);
  if (!wordObj) return res.status(404).json({ error: "Word not found" });

  const correct = guess.trim().toUpperCase() === wordObj.word;
  res.json({ correct, answer: correct ? wordObj.word : undefined });
});

app.post("/api/scramble/skip", authMiddleware, (req, res) => {
  const { id } = req.body;
  const wordObj = WORD_BANK.find((w) => w.id === id);
  if (!wordObj) return res.status(404).json({ error: "Word not found" });
  res.json({ answer: wordObj.word });
});

// Save scramble progress
app.post("/api/scramble/progress", authMiddleware, (req, res) => {
  const { currentIndex, correctCount, completed, score } = req.body;
  const usersData = readUsers();
  const user = usersData.users.find((u) => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: "User not found" });

  user.progress.scramble.currentIndex = currentIndex;
  user.progress.scramble.correctCount = correctCount;
  if (completed) user.progress.scramble.completed = true;
  if (score) user.progress.scramble.score = Math.max(user.progress.scramble.score || 0, score);
  writeUsers(usersData);
  res.json({ ok: true });
});

// Cipher Game - returns user's assigned questions
app.get("/api/cipher", authMiddleware, (req, res) => {
  const assignedIds = req.user.progress.cipher.assignedIds;
  const userCiphers = CIPHER_MESSAGES.filter((c) => assignedIds.includes(c.id));

  const questions = userCiphers.map((c) => ({
    id: c.id,
    encrypted: caesarEncrypt(c.plain, c.shift),
    shift: c.shift,
  }));
  res.json(questions);
});

app.post("/api/cipher/verify", authMiddleware, (req, res) => {
  const { id, guess } = req.body;
  const cipherObj = CIPHER_MESSAGES.find((c) => c.id === id);
  if (!cipherObj) return res.status(404).json({ error: "Cipher not found" });

  const correct = guess.trim().toUpperCase() === cipherObj.plain;
  res.json({ correct, answer: correct ? cipherObj.plain : undefined });
});

app.post("/api/cipher/skip", authMiddleware, (req, res) => {
  const { id } = req.body;
  const cipherObj = CIPHER_MESSAGES.find((c) => c.id === id);
  if (!cipherObj) return res.status(404).json({ error: "Cipher not found" });
  res.json({ answer: cipherObj.plain });
});

// Save cipher progress
app.post("/api/cipher/progress", authMiddleware, (req, res) => {
  const { currentRound, correctCount, completed, score } = req.body;
  const usersData = readUsers();
  const user = usersData.users.find((u) => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: "User not found" });

  user.progress.cipher.currentRound = currentRound;
  user.progress.cipher.correctCount = correctCount;
  if (completed) user.progress.cipher.completed = true;
  if (score) user.progress.cipher.score = Math.max(user.progress.cipher.score || 0, score);
  writeUsers(usersData);
  res.json({ ok: true });
});

// Dots Game
app.get("/api/dots", (req, res) => {
  const payload = Object.values(PATTERNS).reduce((acc, p) => {
    acc[p.id] = { 
      id: p.id, 
      displayName: p.displayName,
      riddleText: p.riddleText,
      hints: p.hints
    };
    return acc;
  }, {});
  res.json(payload);
});

app.post("/api/dots/verify", authMiddleware, (req, res) => {
  const { id, selectedDots } = req.body;
  const patternObj = PATTERNS[id];
  if (!patternObj) return res.status(404).json({ error: "Pattern not found" });

  const correct = JSON.stringify(selectedDots) === JSON.stringify(patternObj.coords);

  if (correct) {
    const usersData = readUsers();
    const user = usersData.users.find((u) => u.id === req.user.id);
    if (user) {
      user.progress.dots.attempts = (user.progress.dots.attempts || 0) + 1;
      writeUsers(usersData);
    }
  }

  res.json({ correct });
});

// Save dots progress
app.post("/api/dots/progress", authMiddleware, (req, res) => {
  const { completed, score, attempts, solvedQuestion, questionState } = req.body;
  const usersData = readUsers();
  const user = usersData.users.find((u) => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: "User not found" });

  if (!user.progress.dots.solvedQuestions) user.progress.dots.solvedQuestions = [];
  if (solvedQuestion && !user.progress.dots.solvedQuestions.includes(solvedQuestion)) {
    user.progress.dots.solvedQuestions.push(solvedQuestion);
  }

  // Per-question state (timer, hints, attempts)
  if (questionState) {
    if (!user.progress.dots.questionState) user.progress.dots.questionState = {};
    Object.assign(user.progress.dots.questionState, questionState);
  }

  if (attempts !== undefined) user.progress.dots.attempts = attempts;
  if (completed) user.progress.dots.completed = true;
  if (score !== undefined) user.progress.dots.score = score;
  
  // also recalculate the total score
  user.totalScore = ["dots", "cipher", "memory", "scramble", "secret"].reduce(
    (sum, g) => sum + (user.progress[g]?.score || 0),
    0
  );
  
  writeUsers(usersData);
  res.json({ ok: true });
});

// Save memory progress
app.post("/api/memory/progress", authMiddleware, (req, res) => {
  const { completed, score } = req.body;
  const usersData = readUsers();
  const user = usersData.users.find((u) => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: "User not found" });

  if (completed) user.progress.memory.completed = true;
  if (score) user.progress.memory.score = Math.max(user.progress.memory.score || 0, score);
  writeUsers(usersData);
  res.json({ ok: true });
});

// ─── Secret Puzzle Endpoints ───

// Get current step for the user
app.get("/api/secret", authMiddleware, (req, res) => {
  const chainId = req.user.progress.secret.chainId;
  const currentStep = req.user.progress.secret.currentStep || 0;
  const chain = SECRET_PUZZLE_CHAINS.find((c) => c.id === chainId);

  if (!chain) return res.status(404).json({ error: "Chain not found" });

  if (currentStep >= chain.steps.length) {
    return res.json({
      completed: true,
      totalSteps: chain.steps.length,
      currentStep,
    });
  }

  const step = chain.steps[currentStep];
  res.json({
    completed: false,
    totalSteps: chain.steps.length,
    currentStep,
    clue: step.clue,
    type: step.type,
    stepId: step.id,
  });
});

// Verify secret puzzle answer
app.post("/api/secret/verify", authMiddleware, (req, res) => {
  const { answer } = req.body;
  const chainId = req.user.progress.secret.chainId;
  const currentStep = req.user.progress.secret.currentStep || 0;
  const chain = SECRET_PUZZLE_CHAINS.find((c) => c.id === chainId);

  if (!chain) return res.status(404).json({ error: "Chain not found" });
  if (currentStep >= chain.steps.length) {
    return res.json({ correct: false, error: "Already completed" });
  }

  const step = chain.steps[currentStep];

  // If answer is null (admin hasn't set it), accept any non-empty answer
  // In production, admin should set the answers first
  let correct = false;
  if (step.answer === null) {
    // For unset answers, accept any answer (placeholder mode)
    correct = answer && answer.trim().length > 0;
  } else {
    correct = answer.trim().toUpperCase() === step.answer.trim().toUpperCase();
  }

  if (correct) {
    const usersData = readUsers();
    const user = usersData.users.find((u) => u.id === req.user.id);
    if (user) {
      user.progress.secret.currentStep = currentStep + 1;
      const baseScore = 200; // per step
      user.progress.secret.score = (currentStep + 1) * baseScore;

      if (currentStep + 1 >= chain.steps.length) {
        user.progress.secret.completed = true;
      }

      user.totalScore = ["dots", "cipher", "memory", "scramble", "secret"].reduce(
        (sum, g) => sum + (user.progress[g]?.score || 0),
        0
      );
      writeUsers(usersData);
    }
  }

  res.json({
    correct,
    nextStep: correct ? currentStep + 1 : currentStep,
    totalSteps: chain.steps.length,
    completed: correct && currentStep + 1 >= chain.steps.length,
  });
});

app.listen(PORT, () => {
  console.log(`Cryptic Hunt server running on http://localhost:${PORT}`);
});
