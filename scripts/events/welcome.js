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

async function circle(ctx, url, x, y, size, border) {
  const r = size / 2;
  const img = await loadImg(url);
  ctx.save();
  ctx.shadowColor = border; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(x, y, r + 5, 0, Math.PI * 2);
  ctx.fillStyle = border; ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  if (img) ctx.drawImage(img, x - r, y - r, size, size);
  else { ctx.fillStyle = "#e5e7eb"; ctx.fillRect(x - r, y - r, size, size); }
  ctx.restore();
  ctx.beginPath(); ctx.arc(x, y, r + 2, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; ctx.stroke();
}

async function makeWhiteCard({ gcImg, userImg, adderImg, userName, threadName, memberCount, adderName, timeStr }) {
  const W = 1200, H = 650;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');

  // সাদা ব্যাকগ্রাউন্ড - স্ক্রিনশটের কালোটার উল্টা
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.roundRect(0, 0, W, H, 30); ctx.fill();

  // বর্ডার
  ctx.strokeStyle = "#e5e7eb"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(2, 2, W - 4, H - 4, 30); ctx.stroke();

  // মাঝখানে ভাগ করা লাইন
  ctx.strokeStyle = "#e5e7eb"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(450, 30); ctx.lineTo(450, H - 30); ctx.stroke();

  // ===== বাম পাশ - NEW MEMBER ( স্ক্রিনশটের মতো ) =====
  ctx.textAlign = "center";
  ctx.fillStyle = "#9ca3af";
  ctx.font = 'bold 24px "Segoe UI", Arial';
  ctx.fillText("N E W   M E M B E R", 225, 70);

  // নতুন মেম্বারের ডিপি - বড় গোল
  await circle(ctx, userImg, 225, 270, 300, "#22c55e");

  // নাম
  ctx.fillStyle = "#111827";
  ctx.font = 'bold 36px "Segoe UI", Arial';
  ctx.fillText(userName, 225, 490);

  // Member No - সবুজ বাটন
  const pill = `${memberCount}th Member`;
  ctx.fillStyle = "#dcfce7";
  const pw = ctx.measureText(pill).width + 40;
  ctx.beginPath(); ctx.roundRect(225 - pw / 2, 515, pw, 42, 21); ctx.fill();
  ctx.fillStyle = "#16a34a";
  ctx.font = 'bold 22px "Segoe UI", Arial';
  ctx.fillText(pill, 225, 543);

  // ===== ডান পাশ - Welcome To Our Group =====
  ctx.textAlign = "left";
  ctx.fillStyle = "#111827";
  ctx.font = 'bold 42px "Segoe UI", Arial';
  ctx.fillText("Welcome To Our Group", 490, 90);

  // নিচে ছোট লাইন
  ctx.fillStyle = "#22c55e";
  ctx.fillRect(490, 105, 180, 4);

  // গ্রুপের ডিপি + গ্রুপ নাম
  await circle(ctx, gcImg, 550, 230, 110, "#ec4899");
  ctx.fillStyle = "#6b7280";
  ctx.font = 'bold 20px "Segoe UI", Arial';
  ctx.fillText("GROUP", 630, 200);
  ctx.fillStyle = "#111827";
  ctx.font = 'bold 30px "Segoe UI", Arial';
  ctx.fillText(threadName, 630, 235);
  ctx.fillStyle = "#9ca3af";
  ctx.font = '20px "Segoe UI", Arial';
  ctx.fillText(`🕒 ${timeStr}`, 630, 265);

  // যে এড করবে তার ডিপি + নাম
  ctx.fillStyle = "#6b7280";
  ctx.font = 'bold 20px "Segoe UI", Arial';
  ctx.fillText("ADDED BY", 630, 360);
  await circle(ctx, adderImg, 550, 420, 100, "#3b82f6");
  ctx.fillStyle = "#111827";
  ctx.font = 'bold 28px "Segoe UI", Arial';
  ctx.fillText(adderName, 630, 430);

  // নিচে ছোট লেখা
  ctx.fillStyle = "#9ca3af";
  ctx.font = '18px "Segoe UI", Arial';
  ctx.fillText("Enjoy Your Stay  •  Stay Active", 490, 560);

  return canvas.toBuffer();
}

module.exports = {
  config: { name: "welcome", version: "7.0", author: "ARIYAN", category: "events" },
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
      const buffer = await makeWhiteCard({ gcImg: groupImage, userImg: userAvatar, adderImg: adderAvatar, userName, threadName, memberCount, adderName, timeStr });
      const tempPath = path.join(tempDir, `welcome_white2_${Date.now()}.png`);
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
        mentions: [{ tag: userName, id: addedUserId }, { tag: adderName, id: adderId }]
      });
      setTimeout(() => { if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath); }, 10000);
    } catch (e) {
      console.error("[White Card 2 Error]:", e);
      const u = event.logMessageData.addedParticipants[0];
      await message.send({ body: `🌸 Welcome ${u.fullName} 💖` });
    }
  }
};
