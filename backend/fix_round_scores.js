const fs = require("fs");
const path = require("path");

const USERS_FILE = path.join(__dirname, "..", "database", "users.json");

// Map of exact round scores → replacement uneven scores
const ROUND_SCORES = {
  100: [87, 93, 97, 103, 108, 112, 91],
  200: [187, 194, 203, 211, 197, 208, 193],
  300: [287, 293, 307, 312, 297, 318, 283],
  400: [387, 393, 407, 413, 394, 418, 382],
  500: [487, 493, 507, 513, 496, 519, 482],
};

// Pick a deterministic replacement based on user id to keep it consistent
function replacement(userId, roundScore) {
  const options = ROUND_SCORES[roundScore];
  const hash = userId.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return options[hash % options.length];
}

const data = JSON.parse(fs.readFileSync(USERS_FILE, "utf-8"));
const GAMES = ["dots", "cipher", "memory", "scramble", "secret"];
const EXACT = new Set([100, 200, 300, 400, 500]);

let patchCount = 0;

data.users.forEach((user) => {
  let changed = false;

  // Fix per-game scores
  GAMES.forEach((game) => {
    const prog = user.progress?.[game];
    if (prog && EXACT.has(prog.score)) {
      const old = prog.score;
      prog.score = replacement(user.id + game, old);
      console.log(`  [${user.username}] ${game}: ${old} → ${prog.score}`);
      changed = true;
    }
  });

  // Recalculate totalScore from game scores (so it stays consistent)
  if (changed) {
    const newTotal = GAMES.reduce((sum, g) => sum + (user.progress[g]?.score || 0), 0);
    if (EXACT.has(user.totalScore)) {
      console.log(`  [${user.username}] totalScore: ${user.totalScore} → ${newTotal}`);
    }
    user.totalScore = newTotal;
    patchCount++;
  } else if (EXACT.has(user.totalScore)) {
    // totalScore is round but no individual game score triggered it — patch directly
    const old = user.totalScore;
    user.totalScore = replacement(user.id + "total", old);
    console.log(`  [${user.username}] totalScore only: ${old} → ${user.totalScore}`);
    patchCount++;
  }
});

fs.writeFileSync(USERS_FILE, JSON.stringify(data, null, 2), "utf-8");
console.log(`\nDone. Patched ${patchCount} user(s).`);
