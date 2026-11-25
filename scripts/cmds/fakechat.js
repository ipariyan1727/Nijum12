const fs = require("fs-extra");
const axios = require("axios");
const { loadImage, createCanvas } = require("canvas");

const TOP_BAR_URL = "https://i.ibb.co/5bqFx6C/2d96e52b17d7.jpg";
const BOTTOM_BAR_URL = "https://i.ibb.co/ccnk9pMq/81194654b06f.jpg";

module.exports = {
  config: {
    name: "fakechat",
    aliases: ["fchat"],
    version: "3.0.0",
    author: "ARIYAN",
    countDown: 5,
    role: 0,
    description: "Fake Messenger chat screenshot",
    category: "fun",
    guide: "{pn} <reply> - Reply to a message with {pn} <your reply>"
  },

  onStart: async function ({ event, message, usersData, args }) {
    try {
      // ১. cache ফোল্ডার না থাকলে বানাবে
      const cacheDir = __dirname + "/cache";
      if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir, { recursive: true });

      if (!event.messageReply)
        return message.reply("❌ একটা মেসেজে Reply করে লিখো:\n\nfakechat আমি তোমাকে ভালোবাসি\n\n» 👑 ARIYAN");

      const friendID = event.messageReply.senderID;
      const friendText = event.messageReply.body;
      const myText = args.join(" ");
      if (!friendText || !myText)
        return message.reply("❌ Reply করা মেসেজে লেখা নাই / তুমি রিপ্লাই লেখো নাই!\n\n» 👑 ARIYAN");

      const friendName = await usersData.getName(friendID).catch(() => "Friend");
      const ts = Date.now();
      const topBarPath = `${cacheDir}/fc_top_${ts}.jpg`;
      const bottomBarPath = `${cacheDir}/fc_bottom_${ts}.jpg`;
      const friendAvtPath = `${cacheDir}/fc_friend_${ts}.jpg`;
      const outputPath = `${cacheDir}/fc_out_${ts}.jpg`;

      // ২. ছবি ডাউনলোড - একটা ফেইল হলেও বাকিটা চলবে
      const [topRes, bottomRes] = await Promise.all([
        axios.get(TOP_BAR_URL, { responseType: "arraybuffer" }).catch(() => null),
        axios.get(BOTTOM_BAR_URL, { responseType: "arraybuffer" }).catch(() => null)
      ]);
      if (!topRes || !bottomRes) return message.reply("❌ টপ/বটম বার ছবি লোড হয় নাই, আবার চেষ্টা করো!");

      let friendRes = null;
      try {
        friendRes = await axios.get(`https://graph.facebook.com/${friendID}/picture?height=200&width=200&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`, { responseType: "arraybuffer" });
      } catch {
        // ফেসবুক থেকে না আসলে ডিফল্ট Avatar
        friendRes = await axios.get("https://i.ibb.co/2kRZ4nY/default-avatar.png", { responseType: "arraybuffer" }).catch(() => null);
        if (!friendRes) return message.reply("❌ প্রোফাইল ছবি আনতে পারলাম না!");
      }

      fs.writeFileSync(topBarPath, Buffer.from(topRes.data));
      fs.writeFileSync(bottomBarPath, Buffer.from(bottomRes.data));
      fs.writeFileSync(friendAvtPath, Buffer.from(friendRes.data));

      const topBarImg = await loadImage(topBarPath);
      const bottomBarImg = await loadImage(bottomBarPath);
      const friendImg = await loadImage(friendAvtPath);

      const W = 720;
      const topBarH = Math.round(topBarImg.height * (W / topBarImg.width));
      const bottomBarH = Math.round(bottomBarImg.height * (W / bottomBarImg.width));
      const bubblePadX = 22, bubblePadY = 16, maxBubbleWidth = 460, avatarSize = 44, fontSize = 26, lineHeight = 34;

      const measureCanvas = createCanvas(10, 10);
      const mctx = measureCanvas.getContext("2d");
      mctx.font = fontSize + "px Sans";
      const friendLines = wrapTextByWidth(mctx, friendText, maxBubbleWidth - bubblePadX * 2);
      const myLines = wrapTextByWidth(mctx, myText, maxBubbleWidth - bubblePadX * 2);
      const friendBubbleW = Math.min(maxBubbleWidth, Math.max(...friendLines.map(l => mctx.measureText(l).width)) + bubblePadX * 2);
      const myBubbleW = Math.min(maxBubbleWidth, Math.max(...myLines.map(l => mctx.measureText(l).width)) + bubblePadX * 2);
      const friendBubbleH = friendLines.length * lineHeight + bubblePadY * 2;
      const myBubbleH = myLines.length * lineHeight + bubblePadY * 2;
      const chatPaddingTop = 40, gapBetween = 30;
      const chatAreaH = friendBubbleH + gapBetween + myBubbleH + 50;
      const H = topBarH + chatPaddingTop + chatAreaH + bottomBarH;

      const canvas = createCanvas(W, H);
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, W, H);
      ctx.drawImage(topBarImg, 0, 0, W, topBarH);

      const now = new Date();
      const timeStr = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Dhaka" });
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 20px Sans";
      ctx.textAlign = "left";
      ctx.fillText(timeStr, 24, 44);

      const headerAvtSize = 56, headerAvtX = 86, headerAvtY = topBarH - 45;
      ctx.save();
      ctx.beginPath();
      ctx.arc(headerAvtX + headerAvtSize / 2, headerAvtY, headerAvtSize / 2, 0, Math.PI * 2);
      ctx.closePath(); ctx.clip();
      drawCoverImage(ctx, friendImg, headerAvtX, headerAvtY - headerAvtSize / 2, headerAvtSize, headerAvtSize);
      ctx.restore();

      const dotRadius = 9, dotX = headerAvtX + headerAvtSize - 4, dotY = headerAvtY + headerAvtSize / 2 - 4;
      ctx.fillStyle = "#000000";
      ctx.beginPath(); ctx.arc(dotX, dotY, dotRadius + 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#31a24c";
      ctx.beginPath(); ctx.arc(dotX, dotY, dotRadius, 0, Math.PI * 2); ctx.fill();

      const nameX = headerAvtX + headerAvtSize + 14;
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "left";
      const fittedName = fitTextToWidth(ctx, friendName, 290, "bold 28px Sans");
      ctx.font = "bold 28px Sans";
      ctx.fillText(fittedName, nameX, headerAvtY + 8);

      let curY = topBarH + chatPaddingTop;
      const friendBubbleX = 40 + avatarSize + 12;
      drawBubble(ctx, friendBubbleX, curY, friendBubbleW, friendBubbleH, "#3a3b3c");
      ctx.fillStyle = "#ffffff"; ctx.font = fontSize + "px Sans";
      friendLines.forEach((line, i) => { ctx.fillText(line, friendBubbleX + bubblePadX, curY + bubblePadY + (i + 1) * lineHeight - 8); });

      ctx.save();
      ctx.beginPath();
      ctx.arc(40 + avatarSize / 2, curY + friendBubbleH / 2, avatarSize / 2, 0, Math.PI * 2);
      ctx.closePath(); ctx.clip();
      drawCoverImage(ctx, friendImg, 40, curY + friendBubbleH / 2 - avatarSize / 2, avatarSize, avatarSize);
      ctx.restore();

      curY += friendBubbleH + gapBetween;
      const myBubbleX = W - 40 - myBubbleW;
      drawBubble(ctx, myBubbleX, curY, myBubbleW, myBubbleH, "#0084ff");
      ctx.fillStyle = "#ffffff"; ctx.font = fontSize + "px Sans";
      myLines.forEach((line, i) => { ctx.fillText(line, myBubbleX + bubblePadX, curY + bubblePadY + (i + 1) * lineHeight - 8); });

      ctx.drawImage(bottomBarImg, 0, H - bottomBarH, W, bottomBarH);
      fs.writeFileSync(outputPath, canvas.toBuffer("image/jpeg", { quality: 0.92 }));
      await message.reply({ attachment: fs.createReadStream(outputPath) });

      [topBarPath, bottomBarPath, friendAvtPath, outputPath].forEach(p => { try { fs.unlinkSync(p); } catch {} });

    } catch (err) {
      console.error("Fakechat Error:", err);
      message.reply("❌ তৈরি করতে সমস্যা হয়েছে, আবার চেষ্টা করো!\nError: " + err.message + "\n\n» 👑 ARIYAN");
    }
  }
};

function drawBubble(ctx, x, y, w, h, color) {
  const r = 20; ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath(); ctx.fill();
}
function wrapTextByWidth(ctx, text, maxWidth) {
  const words = text.split(" "); const lines = []; let current = "";
  for (const word of words) {
    const test = (current + " " + word).trim();
    if (ctx.measureText(test).width > maxWidth && current) { lines.push(current.trim()); current = word; } else { current = test; }
  }
  if (current.trim()) lines.push(current.trim());
  return lines.length ? lines : [""];
}
function fitTextToWidth(ctx, text, maxWidth, font) {
  ctx.font = font;
  if (ctx.measureText(text).width <= maxWidth) return text;
  let truncated = text;
  while (truncated.length > 1 && ctx.measureText(truncated + "...").width > maxWidth) { truncated = truncated.slice(0, -1); }
  return truncated + "...";
}
function drawCoverImage(ctx, img, x, y, w, h) {
  const scale = Math.max(w / img.width, h / img.height);
  const dw = img.width * scale, dh = img.height * scale;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}
