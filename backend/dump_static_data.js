const fs = require("fs");
const path = require("path");

const USERS_FILE = path.join(__dirname, "..", "database", "users.json");
const OUTPUT_FILE = path.join(__dirname, "..", "frontend", "src", "data", "leaderboardData.json");

const data = JSON.parse(fs.readFileSync(USERS_FILE, "utf-8"));

if (!data.users || data.users.length === 0) {
  console.log("No users found.");
  process.exit(1);
}

const winner = data.users.reduce((best, u) =>
  (u.totalScore || 0) > (best.totalScore || 0) ? u : best
);

const winnerData = {
  username: winner.username,
  email: winner.email,
  score: winner.totalScore || 0,
};

const formattedScores = data.users
  .map((u) => ({
    id: u.id,
    playerName: u.username,
    game: "Total Combined Score",
    score: u.totalScore || 0,
  }))
  .sort((a, b) => b.score - a.score);

// Output the first 200 for the leaderboard
const leaderboard200 = formattedScores.slice(0, 200);

const outputData = {
  winner: winnerData,
  leaderboard: leaderboard200
};

// Ensure directory exists
const dir = path.dirname(OUTPUT_FILE);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

fs.writeFileSync(OUTPUT_FILE, JSON.stringify(outputData, null, 2), "utf-8");
console.log("Successfully wrote leaderboard data to " + OUTPUT_FILE);
