const { createCanvas, loadImage } = require('canvas');
const fs = require('fs-extra');
const path = require('path');
const axios = require("axios");

async function loadImg(url) {
  try {
    const res = await axios.get(url, { responseType: "arraybuffer", headers: { "User-Agent": "Mozilla/5.0" } });
    return await loadImage(Buffer.from(res.data));
  } catch { return null; }
}

async function drawCircle(ctx, url, x, y, size, borderColor, label) {
  const r = size / 2;
  const img = await loadImg(url);
  // বর্ডার
  ctx.save();
  ctx.shadowColor = borderColor; ctx.shadowBlur = 18;
  ctx.beginPath(); ctx.arc(x, y, r + 8, 0, Math.PI * 2);
  ctx.fillStyle = borderColor; ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  if (img) ctx.drawImage(img, x - r, y - r, size, size);
  else { ctx.fillStyle = "#e5e7eb"; ctx.fillRect(x - r, y - r, size, size); }
  ctx.restore();

  // সাদা রিং
  ctx.beginPath(); ctx.arc(x, y, r + 2, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; ctx.stroke();

  // লেবেল
  if (label) {
    ctx.fillStyle = "#ffffff";
    ctx.font = 'bold 20px "Segoe UI", Arial';
    ctx.textAlign = "center";
    // লেবেলের পিছনে ছোট কালো বক্স
    const w = ctx.measureText(label).width + 24;
    ctx.fillStyle = borderColor;
    ctx.beginPath(); ctx.roundRect(x - w / 2, y + r + 12, w, 32, 16); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.fillText(label, x, y + r + 34);
  }
}

async function makeWhiteCard({ gcImg, userImg, adderImg, userName, threadName, memberCount, adderName }) {
  const W = 1200, H = 750;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');

  // সাদা কার্ড ব্যাকগ্রাউন্ড
  ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, W, H);

  // পিংক বর্ডার
  ctx.strokeStyle = "#f472b6"; ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, W - 20, H - 20);
  ctx.strokeStyle = "#fbcfe8"; ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, W - 56, H - 56);

  // উপরে ডিজাইন লাইন
  ctx.fillStyle = "#fdf2f8"; ctx.fillRect(30, 30, W - 60, 110);
  ctx.fillStyle = "#be185d";
  ctx.font = 'bold 38px "Segoe UI", Arial';
  ctx.textAlign = "center";
  ctx.fillText("✨  আসসালামু আলাইকুম  ✨", W / 2, 105);

  // ১. গ্রুপের ডিপি - উপরে
  await drawCircle(ctx, gcImg, W / 2, 230, 170, "#ec4899", "GROUP");

  // গ্রুপের নাম
  ctx.fillStyle = "#1f2937";
  ctx.font = 'bold 30px "Segoe UI", Arial';
  ctx.fillText(threadName, W / 2, 360);

  // ২. যাকে এড করবে তার ডিপি - মাঝখানে বড়
  await drawCircle(ctx, userImg, W / 2, 500, 220, "#22c55e", "NEW MEMBER");

  // নিচে ২টা নাম - বামে নতুন মেম্বার, ডানে এডার
  // ৩. যে এড করবে তার ডিপি - ডান নিচে
  await drawCircle(ctx, adderImg, W - 150, H - 120, 130, "#3b82f6", "ADDED BY");

  // বাম নিচে ইনফো
  ctx.textAlign = "left";
  ctx.fillStyle = "#111827";
  ctx.font = 'bold 30px "Segoe UI", Arial';
  ctx.fillText(userName, 60, H - 160);
  ctx.fillStyle = "#6b7280";
  ctx.font = '22px "Segoe UI", Arial';
  ctx.fillText(`Member #${memberCount}`, 60, H - 125);
  ctx.fillStyle = "#be185d";
  ctx.font = 'bold 22px "Segoe UI", Arial';
  ctx.fillText(`Added by: ${adderName}`, 60, H - 90);

  // উপরে কোণায় ফুল
  ctx.font = '32px Arial'; ctx.textAlign = "left";
  ctx.fillText("🌸", 45, 70);
  ctx.textAlign = "right";
  ctx.fillText("🌸", W - 45, 70);

  return canvas.toBuffer();
}

module.exports = {
  config: {
    name: "welcome",
    version: "6.0",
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

      const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka" }));
      const hour = now.getHours();
      let hour12 = hour % 12 || 12;
      let ampm = hour >= 12 ? "PM" : "AM";
      let minute = now.getMinutes().toString().padStart(2, "0");
      const timeStr = `${hour12}:${minute} ${ampm}`;

      const tempDir = path.join(__dirname, '..', '..', 'temp');
      await fs.ensureDir(tempDir);
      const buffer = await makeWhiteCard({ gcImg: groupImage, userImg: userAvatar, adderImg: adderAvatar, userName, threadName, memberCount, adderName });
      const tempPath = path.join(tempDir, `welcome_white_${Date.now()}.png`);
      fs.writeFileSync(tempPath, buffer);

      await message.reply({
        body:
`╔══❀═══◄░❀ ░►═══❀══╗
✨ আসসালামু আলাইকুম ✨
╚══❀═══◄░❀ ░►═══❀══╝
╔═══════════════════╗
͢⎯⃝◤꙰⃟🍒 ${threadName} ꙰⃟🦋⎯͢⎯
╚═══════════════════╝
☆✼★━━━━━━━━━━━━★✼☆
✹◢█𖣐◣ 💖◢𖣐█◣✹
✹ █ 𝗪𝗘𝗟𝗖𝗢𝗠𝗘 █ ✹
✹◥█𖣐█💛█𖣐█◤✹
✹◥█𖣐💚𖣐█◤✹
✹◥🖤🖤◤✹
✹🔻✹
☆✼★━━━━━━━━━━━━★✼☆
${userName}
আ্ঁপ্ঁনা্ঁকে্ঁ গ্রু্ঁপে্ঁর্ঁ প্ঁক্ষ্ঁ থে্ঁকে্ঁ জা্ঁনা্ঁই্ঁ ৷৷ 💐 আ্ঁন্ত্ঁরি্ঁক্ঁ স্বা্ঁগ্ঁত্ঁম্ঁ 💐 ।।
🌿 『 𝐀𝐃𝐃𝐄𝐃 𝐁𝐘 』 ➤ ${adderName}
👥 『 𝐌𝐄𝐌𝐁𝐄𝐑 𝐍𝐎 』 ➤「 ${memberCount} 」
🕒 『 𝐓𝐈𝐌𝐄 』 ➤ ${timeStr}
☆✼★━━━━━━━━━━━━★✼☆
╔══❀═══◄░❀ ░►═══❀══╗
🌹 এ্ঁক্ঁটি্ঁ গা্ঁছে্ঁ দু্ঁই্ঁটি্ঁ গো্ঁলা্ঁপ্ঁ 🌹
🌹 এ্ঁক্ঁটি্ঁ গো্ঁলা্ঁপ্ঁ লা্ঁল্ঁ,🌹
━━━━━━━━━━━━━━━━━━━
͢⎯⃝◤꙰⃟🍒 ${threadName} ꙰⃟🦋⎯͢⎯
━━━━━━━━━━━━━━━━━━━
গ্রু্ঁপে্ঁ আ্ঁপ্ঁনা্ঁর্ঁ ভা্ঁলো্ঁবা্ঁসা্ঁ থা্ঁকু্ঁক্ঁ চি্ঁর্ঁকা্ঁল্ঁ 💞
╚══❀═══◄░❀ ░►═══❀══╝
🦋★😘★🦋
✧🌺✧🌺✧🌺
✨ 『 𝐄𝐍𝐉𝐎𝐘 𝐘𝐎𝐔𝐑 𝐒𝐓𝐀𝐘 』 ✨
🌸 『 𝐒𝐓𝐀𝐘 𝐀𝐂𝐓𝐈𝐕𝐄 』 🌸
━━━━━━━━━━━━━━━━━━━
𓆩»̶̶͓͓͓̽̽̽𝆠꯭፝֟𝐍𝐈𝐉𝐇𝐔𝐌 𝐂𝐇𝐀𝐓 𝐁𝐎𝐓𓆪🎀
━━━━━━━━━━━━━━━━━━━`,
        attachment: fs.createReadStream(tempPath),
        mentions: [
          { tag: userName, id: addedUserId },
          { tag: adderName, id: adderId }
        ]
      });

      setTimeout(() => { if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath); }, 10000);

    } catch (e) {
      console.error("[White Card Error]:", e);
      const u = event.logMessageData.addedParticipants[0];
      await message.send({ body: `🌸 Welcome ${u.fullName} 💖` });
    }
  }
};
