const { createCanvas, loadImage } = require('canvas');
const fs = require('fs-extra');
const path = require('path');
const axios = require("axios");

// নতুন ব্যাকগ্রাউন্ড - নতুন লুক
const backgroundImages = [
  "https://i.imgur.com/8Qm5q3R.jpeg",
  "https://i.imgur.com/3t6Kq3b.jpeg",
  "https://i.imgur.com/mtSrSYh.jpeg",
  "https://i.imgur.com/LwoDuzZ.jpeg",
  "https://i.imgur.com/XVRFwns.jpeg"
];

const bgCache = new Map();
async function getBg(url) {
  if (bgCache.has(url)) return bgCache.get(url);
  try {
    const res = await axios.get(url, { responseType: "arraybuffer", headers: { "User-Agent": "Mozilla/5.0" } });
    const img = await loadImage(Buffer.from(res.data));
    bgCache.set(url, img);
    return img;
  } catch { return null; }
}

async function circleImg(ctx, url, x, y, size, color) {
  const r = size / 2;
  try {
    const res = await axios.get(url, { responseType: "arraybuffer", headers: { "User-Agent": "Mozilla/5.0" } });
    const img = await loadImage(Buffer.from(res.data));
    // গ্লো বর্ডার
    ctx.save();
    ctx.shadowColor = color; ctx.shadowBlur = 25;
    ctx.beginPath(); ctx.arc(x, y, r + 6, 0, Math.PI * 2);
    ctx.fillStyle = color; ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(img, x - r, y - r, size, size);
    ctx.restore();
    // সাদা রিং
    ctx.beginPath(); ctx.arc(x, y, r + 2, 0, Math.PI * 2);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; ctx.stroke();
  } catch {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color; ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = `bold ${r}px Arial`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("?", x, y);
  }
}

async function makeCard({ gcImg, userImg, adderImg, userName, threadName, memberCount, adderName, greet, timeStr }) {
  const W = 1100, H = 650;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');

  const bg = await getBg(backgroundImages[Math.floor(Math.random() * backgroundImages.length)]);
  if (bg) ctx.drawImage(bg, 0, 0, W, H);
  else { ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, W, H); }

  // ডার্ক লেয়ার
  ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(0, 0, W, H);

  // উপরে গ্রুপের লোগো ছোট করে + গ্রুপ নাম
  await circleImg(ctx, gcImg, 90, 85, 110, "#f472b6");
  ctx.textAlign = "left";
  ctx.fillStyle = "#fff";
  ctx.font = 'bold 32px "Segoe UI", Arial';
  ctx.fillText(threadName, 170, 75);
  ctx.fillStyle = "#fda4af";
  ctx.font = '22px "Segoe UI", Arial';
  ctx.fillText(`${greet}  •  ${timeStr}`, 170, 110);

  // মাঝখানে মেম্বারের বড় ছবি
  await circleImg(ctx, userImg, W / 2, 280, 240, "#22c55e");

  // WELCOME
  ctx.textAlign = "center";
  ctx.font = 'bold 62px "Segoe UI", Arial';
  const grad = ctx.createLinearGradient(W / 2 - 220, 0, W / 2 + 220, 0);
  grad.addColorStop(0, "#f472b6"); grad.addColorStop(0.5, "#a78bfa"); grad.addColorStop(1, "#22c55e");
  ctx.fillStyle = grad;
  ctx.fillText("✦ WELCOME ✦", W / 2, 470);

  // নাম
  ctx.fillStyle = "#ffffff";
  ctx.font = 'bold 42px "Segoe UI", Arial';
  ctx.fillText(userName, W / 2, 520);

  // নিচে বক্স
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.beginPath(); ctx.roundRect(W / 2 - 320, 545, 640, 70, 20); ctx.fill();
  ctx.fillStyle = "#e2e8f0";
  ctx.font = 'bold 24px "Segoe UI", Arial';
  ctx.fillText(`Member #${memberCount}   •   Added by ${adderName}`, W / 2, 590);

  // ডানে নিচে যে এড করছে তার ছবি
  await circleImg(ctx, adderImg, W - 85, H - 85, 90, "#3b82f6");

  return canvas.toBuffer();
}

module.exports = {
  config: {
    name: "welcome",
    version: "4.0",
    author: "ARIYAN",
    category: "events"
  },

  onStart: async ({ threadsData, event, message, usersData, api }) => {
    if (event.logMessageType !== "log:subscribe") return;
    try {
      const threadID = event.threadID;
      const addedUser = event.logMessageData.addedParticipants[0];
      const addedUserId = addedUser.userFbId;
      const userName = addedUser.fullName;
      const botID = api.getCurrentUserID();
      if (addedUserId === botID) return;

      const threadInfo = await threadsData.get(threadID) || {};
      const threadName = threadInfo.threadName || "Group";
      const memberCount = threadInfo.members ? (Array.isArray(threadInfo.members) ? threadInfo.members.length : Object.keys(threadInfo.members).length) : 1;

      const adderId = event.author;
      const [userAvatar, adderAvatar, adderName] = await Promise.all([
        usersData.getAvatarUrl(addedUserId),
        usersData.getAvatarUrl(adderId),
        usersData.getName(adderId)
      ]);
      const groupImage = threadInfo.imageSrc || 'https://i.imgur.com/7Qk8k6c.png';

      // টাইম + শুভেচ্ছা অটো
      const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka" }));
      const hour = now.getHours();
      let hour12 = hour % 12 || 12;
      let ampm = hour >= 12 ? "PM" : "AM";
      let minute = now.getMinutes().toString().padStart(2, "0");
      const timeStr = `${hour12}:${minute} ${ampm}`;
      let greet = "🌙 শুভ রাত্রি";
      if (hour >= 5 && hour < 12) greet = "🌅 শুভ সকাল";
      else if (hour >= 12 && hour < 15) greet = "☀️ শুভ দুপুর";
      else if (hour >= 15 && hour < 18) greet = "🌇 শুভ বিকাল";
      else if (hour >= 18 && hour < 21) greet = "🌆 শুভ সন্ধ্যা";

      const tempDir = path.join(__dirname, '..', '..', 'temp');
      await fs.ensureDir(tempDir);
      const buffer = await makeCard({ gcImg: groupImage, userImg: userAvatar, adderImg: adderAvatar, userName, threadName, memberCount, adderName, greet, timeStr });
      const tempPath = path.join(tempDir, `welcome_new_${Date.now()}.png`);
      fs.writeFileSync(tempPath, buffer);

      await message.reply({
        body:
`╔═══════ ❀ ═══════╗
${greet} ✨
╚═══════ ❀ ═══════╝

💖 ${userName} 💖
আমাদের পরিবারে তোমাকে স্বাগতম 🫶

┏━━━━━━━━━━━━━┓
🏡 গ্রুপ : ${threadName}
👑 এড করেছে : ${adderName}
👥 মেম্বার : ${memberCount} তম
🕒 টাইম : ${timeStr}
┗━━━━━━━━━━━━━┛

🌹 ভালোবাসা থাকুক চিরকাল 💞
✨ সবাই ওয়েলকাম জানাও ✨

— Stay Active, Stay Happy 🌸`,
        attachment: fs.createReadStream(tempPath)
      });

      setTimeout(() => { if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath); }, 10000);

    } catch (e) {
      console.error("[Welcome New Error]:", e);
      const u = event.logMessageData.addedParticipants[0];
      await message.send({ body: `🌸 Welcome ${u.fullName} 💖\nআমাদের গ্রুপে স্বাগতম!` });
    }
  }
};
