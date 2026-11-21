const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");
const { createCanvas, loadImage } = require("canvas");

const CACHE = path.join(__dirname, "cache", "callcard");
fs.ensureDirSync(CACHE);

// বাংলা লেখা ঠিকমতো দেখাতে চাইলে বাংলা TTF ফন্ট fonts ফোল্ডারে রেখে নিচের দুই লাইন আনকমেন্ট করুন
// const { registerFont } = require("canvas");
// registerFont(path.join(__dirname, "fonts", "NotoSansBengali-Bold.ttf"), { family: "BengaliFont" });
const FONT = "sans-serif";

// ১২টি আলাদা ডিজাইন থিম
const THEMES = [
  { name: "Rose Romance",   bg: ["#ff758c", "#ff7eb3", "#7b2cbf"], accent: "#ffd6e7", pattern: "hearts" },
  { name: "Midnight Love",  bg: ["#0f0c29", "#302b63", "#24243e"], accent: "#ff4fa3", pattern: "stars" },
  { name: "Sunset Kiss",    bg: ["#ff512f", "#dd2476", "#f7971e"], accent: "#fff3b0", pattern: "sparkles" },
  { name: "Lavender Dream", bg: ["#c471ed", "#f64f59", "#12c2e9"], accent: "#ffffff", pattern: "petals" },
  { name: "Neon Heart",     bg: ["#0a0a0a", "#2a0030", "#000000"], accent: "#ff00c8", pattern: "rings" },
  { name: "Golden Hearts",  bg: ["#f7971e", "#ffd200", "#ff6a00"], accent: "#ffffff", pattern: "hearts" },
  { name: "Ocean Love",     bg: ["#2193b0", "#6dd5ed", "#0f2027"], accent: "#e0f7ff", pattern: "bubbles" },
  { name: "Cherry Blossom", bg: ["#ffafbd", "#ffc3a0", "#ff6f91"], accent: "#ffffff", pattern: "petals" },
  { name: "Royal Purple",   bg: ["#4b0082", "#8e2de2", "#1a002e"], accent: "#ffd700", pattern: "sparkles" },
  { name: "Mint Glow",      bg: ["#00b09b", "#96c93d", "#0b3d2e"], accent: "#f0fff4", pattern: "bubbles" },
  { name: "Crimson Night",  bg: ["#8e0e00", "#1f1c2c", "#c31432"], accent: "#ffb3c1", pattern: "hearts" },
  { name: "Candy Pop",      bg: ["#ff9a9e", "#fecfef", "#a18cd1"], accent: "#ffffff", pattern: "confetti" }
];

let lastTheme = -1;

// ---------- ড্রয়িং হেল্পার ----------
function heart(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + s / 4);
  ctx.bezierCurveTo(x, y, x - s / 2, y, x - s / 2, y + s / 4);
  ctx.bezierCurveTo(x - s / 2, y + s / 2, x, y + s * 0.75, x, y + s);
  ctx.bezierCurveTo(x, y + s * 0.75, x + s / 2, y + s / 2, x + s / 2, y + s / 4);
  ctx.bezierCurveTo(x + s / 2, y, x, y, x, y + s / 4);
  ctx.closePath();
  ctx.fill();
}

function sparkle(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.quadraticCurveTo(x, y, x + s, y);
  ctx.quadraticCurveTo(x, y, x, y + s);
  ctx.quadraticCurveTo(x, y, x - s, y);
  ctx.quadraticCurveTo(x, y, x, y - s);
  ctx.fill();
}

function drawPattern(ctx, type, color, W, H) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  for (let i = 0; i < 45; i++) {
    const x = Math.random() * W, y = Math.random() * H;
    const s = 8 + Math.random() * 26;
    ctx.globalAlpha = 0.15 + Math.random() * 0.25;
    switch (type) {
      case "hearts":   heart(ctx, x, y, s); break;
      case "stars":
      case "sparkles": sparkle(ctx, x, y, s); break;
      case "petals":
        ctx.beginPath();
        ctx.ellipse(x, y, s / 2.5, s, Math.random() * Math.PI, 0, Math.PI * 2);
        ctx.fill(); break;
      case "bubbles":
        ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.stroke(); break;
      case "rings":
        ctx.beginPath(); ctx.arc(x, y, s * 1.5, 0, Math.PI * 2); ctx.stroke(); break;
      case "confetti":
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.random() * Math.PI);
        ctx.fillRect(-s / 2, -3, s, 6); ctx.restore(); break;
    }
  }
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fitFontSize(ctx, text, maxWidth, startSize) {
  let size = startSize;
  do {
    ctx.font = `bold ${size}px ${FONT}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 4;
  } while (size > 24);
  return size;
}

// ---------- কল কার্ড বানানো ----------
async function buildCard(name, avatarUrl, theme) {
  const W = 900, H = 500;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext("2d");

  // ব্যাকগ্রাউন্ড গ্রেডিয়েন্ট
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, theme.bg[0]);
  grad.addColorStop(0.5, theme.bg[1]);
  grad.addColorStop(1, theme.bg[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // গ্লো এবং প্যাটার্ন
  const glow = ctx.createRadialGradient(260, 250, 60, 260, 250, 420);
  glow.addColorStop(0, "rgba(255,255,255,0.35)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  drawPattern(ctx, theme.pattern, theme.accent, W, H);

  // গ্লাস কার্ড
  ctx.save();
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 4;
  roundRect(ctx, 25, 25, W - 50, H - 50, 40);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // প্রোফাইল পিক
  const cx = 240, cy = 250, r = 130;
  ctx.save();
  ctx.shadowColor = theme.accent;
  ctx.shadowBlur = 40;
  const ring = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  ring.addColorStop(0, theme.accent);
  ring.addColorStop(1, theme.bg[0]);
  ctx.strokeStyle = ring;
  ctx.lineWidth = 12;
  ctx.beginPath(); ctx.arc(cx, cy, r + 10, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  try {
    const res = await axios.get(avatarUrl, { responseType: "arraybuffer", timeout: 15000 });
    const img = await loadImage(Buffer.from(res.data));
    const scale = Math.max((r * 2) / img.width, (r * 2) / img.height);
    const iw = img.width * scale, ih = img.height * scale;
    ctx.drawImage(img, cx - iw / 2, cy - ih / 2, iw, ih);
  } catch (e) {
    // প্রোফাইল পিক না পেলে নামের প্রথম অক্ষর
    ctx.fillStyle = theme.accent;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.fillStyle = theme.bg[0];
    ctx.font = `bold 120px ${FONT}`;
    ctx.textAlign = "center";
    ctx.fillText((name[0] || "?").toUpperCase(), cx, cy + 40);
  }
  ctx.restore();

  // ডান পাশের লেখা
  ctx.textAlign = "left";
  ctx.fillStyle = theme.accent;
  ctx.font = `bold 26px ${FONT}`;
  ctx.fillText("♥  CALL JOINED  ♥", 420, 150);

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = "#ffffff";
  const size = fitFontSize(ctx, name, 440, 72);
  ctx.font = `bold ${size}px ${FONT}`;
  ctx.fillText(name, 420, 250);
  ctx.restore();

  ctx.fillStyle = theme.accent;
  ctx.font = `italic 30px ${FONT}`;
  ctx.fillText("কলে স্বাগতম 💖", 420, 320);

  ctx.font = `bold 20px ${FONT}`;
  ctx.globalAlpha = 0.85;
  ctx.fillText(`Style: ${theme.name}`, 420, 400);
  ctx.globalAlpha = 1;

  return canvas.toBuffer("image/png");
}

// ---------- মূল ফাংশন ----------
async function sendCallCard({ api, message, uid }) {
  const info = await api.getUserInfo(uid);
  const name = info[uid]?.name || "Unknown";
  const avatarUrl = `https://graph.facebook.com/${uid}/picture?width=720&height=720`;

  // প্রতিবার আগেরটা বাদে ভিন্ন থিম
  let idx;
  do { idx = Math.floor(Math.random() * THEMES.length); } while (idx === lastTheme);
  lastTheme = idx;

  const buffer = await buildCard(name, avatarUrl, THEMES[idx]);
  const file = path.join(CACHE, `${uid}_${Date.now()}.png`);
  fs.writeFileSync(file, buffer);

  await message.reply({
    body: `💞 ${name} কলে যোগ দিয়েছে!`,
    attachment: fs.createReadStream(file)
  });
  setTimeout(() => fs.remove(file).catch(() => {}), 60 * 1000);
}

module.exports = {
  config: {
    name: "callcard",
    aliases: ["cc"],
    version: "1.1",
    author: "you",
    countDown: 5,
    role: 0,
    shortDescription: "কলে জয়েন করলে সুন্দর কল কার্ড",
    longDescription: "কল জয়েনকারীর ফেসবুক নাম ও প্রোফাইল পিক দিয়ে ১২ ডিজাইনের কার্ড",
    category: "fun",
    guide: "{pn} — নিজের কার্ড\n{pn} @মেনশন — ওই ব্যক্তির কার্ড"
  },

  // কমান্ড হিসেবে ব্যবহার
  onStart: async function ({ api, event, message }) {
    try {
      const uid = Object.keys(event.mentions || {})[0] || event.senderID;
      await sendCallCard({ api, message, uid });
    } catch (err) {
      console.error("[callcard]", err);
      message.reply("❌ কল কার্ড বানাতে সমস্যা হয়েছে।");
    }
  },

  // গ্রুপে কল জয়েন ইভেন্ট ধরার চেষ্টা (ফ্রেমওয়ার্ক সাপোর্ট করলে কাজ করবে)
  onEvent: async function ({ api, event, message }) {
    const type = String(event.logMessageType || event.type || "").toLowerCase();
    if (!type.includes("call")) return;
    const uid = event.logMessageData?.joinedUserID || event.author || event.senderID;
    if (!uid) return;
    try {
      await sendCallCard({ api, message, uid });
    } catch (err) {
      console.error("[callcard event]", err);
    }
  }
};
