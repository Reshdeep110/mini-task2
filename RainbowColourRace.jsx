import React, { useState } from "react";

const COLORS = [
  { name: "red", hex: "#EF4444" },
  { name: "orange", hex: "#F97316" },
  { name: "yellow", hex: "#FACC15" },
  { name: "green", hex: "#10B981" },
  { name: "blue", hex: "#3B82F6" },
  { name: "indigo", hex: "#6366F1" },
  { name: "violet", hex: "#8B5CF6" },
  { name: "pink", hex: "#EC4899" },
  { name: "teal", hex: "#14B8A6" },
  { name: "brown", hex: "#A16207" },
  { name: "black", hex: "#111827" },
  { name: "white", hex: "#FFFFFF" },
  { name: "cyan", hex: "#06B6D4" },
  { name: "lime", hex: "#84CC16" }
];

function randomColor(excludeName) {
  const pool = COLORS.filter((c) => c.name !== excludeName);
  return pool[Math.floor(Math.random() * pool.length)];
}

export default function RainbowColourRace() {
  const [current, setCurrent] = useState(randomColor());
  const [countdown, setCountdown] = useState(3);
  const [running, setRunning] = useState(false);
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    try {
      return Number(localStorage.getItem("rcr_high")) || 0;
    } catch {
      return 0;
    }
  });
  const [lives, setLives] = useState(3);

  function tick() {
    if (!running) return;
    if (countdown > 0) {
      setTimeout(() => setCountdown(countdown - 1), 1000);
    } else {
      evaluateAnswer();
      setCountdown(3);
      setCurrent(randomColor(current?.name));
      setTimeout(() => setCountdown(2), 1000); 
    }
  }

  function evaluateAnswer() {
    const answer = input.trim().toLowerCase();
    const correct = current.name.toLowerCase();
    if (answer === correct) {
      const ns = score + 1;
      setScore(ns);
      if (ns > highScore) {
        setHighScore(ns);
        try {
          localStorage.setItem("rcr_high", String(ns));
        } catch {}
      }
    } else {
      setLives(lives - 1);
    }
    setInput("");
    if (lives - 1 <= 0) {
      setRunning(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    evaluateAnswer();
    setCountdown(3);
    setCurrent(randomColor(current?.name));
  }

  function startGame() {
    setScore(0);
    setLives(3);
    setCountdown(3);
    setCurrent(randomColor());
    setRunning(true);
    setInput("");
    setTimeout(() => setCountdown(2), 1000);
  }

  function stopGame() {
    setRunning(false);
  }

  if (running) {
    tick();
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-purple-600 via-pink-500 to-yellow-400">
      <div className="w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden grid md:grid-cols-2 backdrop-blur-lg bg-white/10 border border-white/20">
        <div
          className="p-8 flex flex-col items-center justify-center transition-colors duration-500"
          style={{ background: current.hex }}
        >
          <div className="w-full text-center mb-6">
            <h2 className="text-3xl font-bold text-white drop-shadow-lg">
              Rainbow Colour Race
            </h2>
            <p className="mt-2 text-sm text-white/90">
              Type the colour name before it changes!
            </p>
          </div>

          <div className="flex items-center gap-6 mb-8">
            <div className="text-center">
              <div className="text-sm text-white/90">Time</div>
              <div className="text-5xl font-extrabold text-white animate-pulse">
                {Math.max(0, countdown)}
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-white/90">Score</div>
              <div className="text-5xl font-extrabold text-white">{score}</div>
            </div>
            <div className="text-center">
              <div className="text-sm text-white/90">Lives</div>
              <div className="text-3xl font-bold text-red-200 drop-shadow">
                {"❤".repeat(lives)}
              </div>
            </div>
          </div>

          <div className="w-full max-w-md">
            <form onSubmit={handleSubmit} className="flex gap-3">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type color name (e.g. blue)"
                className="flex-1 rounded-xl p-3 border border-white/40 bg-white/30 text-white placeholder-white/70 outline-none focus:ring-2 focus:ring-white/80"
                disabled={!running || lives <= 0}
                autoComplete="off"
              />
              <button
                type="submit"
                disabled={!running || lives <= 0}
                className="px-5 py-2 rounded-xl bg-white text-black font-semibold hover:bg-gray-200 transition disabled:opacity-50"
              >
                Check
              </button>
            </form>
          </div>

          <p className="mt-4 text-sm text-white/80">
            Current colour hex:{" "}
            <span className="font-semibold">{current.hex}</span>
          </p>

          {!running && (
            <div className="mt-6 flex gap-3">
              <button
                onClick={startGame}
                className="px-6 py-2 rounded-xl bg-white text-black font-semibold shadow hover:scale-105 transition"
              >
                Start
              </button>
              <button
                onClick={() => {
                  setScore(0);
                  setHighScore(0);
                  try {
                    localStorage.removeItem("rcr_high");
                  } catch {}
                }}
                className="px-6 py-2 rounded-xl bg-black/30 text-white hover:bg-black/50 transition"
              >
                Reset High
              </button>
            </div>
          )}

          {running && (
            <div className="mt-6">
              <button
                onClick={stopGame}
                className="px-6 py-2 rounded-xl bg-black/30 text-white hover:bg-black/50 transition"
              >
                Pause
              </button>
            </div>
          )}
        </div>

        <div className="p-8 bg-white/90">
          <h3 className="text-xl font-bold mb-4">Game Info</h3>
          <ul className="text-sm space-y-2 text-gray-700">
            <li>• A new random colour appears every 3 seconds.</li>
            <li>
              • Type the colour name (case-insensitive) and press{" "}
              <span className="font-semibold">Check</span> or Enter.
            </li>
            <li>• Correct answer: +1 score. Wrong answer or timeout: lose one life.</li>
            <li>• You have 3 lives. Game ends when lives reach 0.</li>
            <li>• High score is stored locally in your browser.</li>
          </ul>

          <div className="mt-6">
            <h4 className="text-sm text-gray-500">High Score</h4>
            <div className="text-3xl font-extrabold text-gray-800">{highScore}</div>
          </div>

          <div className="mt-6">
            <h4 className="text-sm text-gray-500 mb-2">Color list</h4>
            <div className="grid grid-cols-2 gap-2">
              {COLORS.map((c) => (
                <div
                  key={c.name}
                  className="flex items-center gap-2 p-2 rounded-md border bg-white shadow-sm"
                >
                  <div
                    style={{ background: c.hex }}
                    className="w-6 h-6 rounded"
                  />
                  <div className="text-sm font-medium">{c.name}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 text-xs text-gray-500">
            Tip: Keep your eyes on the input box — speed matters!
          </div>
        </div>
      </div>
    </div>
  );
}
