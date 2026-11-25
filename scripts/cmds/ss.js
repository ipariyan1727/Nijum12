const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");
const https = require("https");
const Jimp = require("jimp");

module.exports = {
  config: {
    name: "ss",
    version: "5.0",
    author: "𝆠፝𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
    role: 0,
    description: "Website SS + Mention Call SS Template",
    prefix: true,
    category: "utilities",
    cooldowns: 6
  },

  onStart: async function ({ api, event, args }) {
    // ===== ss @mention - CALL SS =====
    if (event.mentions && Object.keys(event.mentions).length > 0) {
      const mentionedUID = Object.keys(event.mentions)[0];
      let name = event.mentions[mentionedUID];
      let avatarUrl = null;

      try {
        const info = await api.getUserInfo(mentionedUID);
        if (info && info[mentionedUID]) {
          name = info[mentionedUID].name; // যাকে মেনশন দিবা তার নাম অটো - সিয়াম ফিক্সড না
          avatarUrl = info[mentionedUID].thumbSrc;
        }
      } catch (e) {}

      if (!avatarUrl) return api.sendMessage("❌ প্রোফাইল পাওয়া যায় নাই", event.threadID, event.messageID);

      try {
        const cacheDir = path.join(__dirname, "cache");
        if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir, { recursive: true });
        const outPath = path.join(cacheDir, `ss_call_${mentionedUID}.png`);
        const templatePath = path.join(__dirname, "template.png");

        if (!fs.existsSync(templatePath)) {
          return api.sendMessage("❌ template.png পাওয়া যায় নাই! ss.js এর পাশে template.png রাখো", event.threadID, event.messageID);
        }

        // টেমপ্লেট লোড - তোমার দেওয়া ছবিটাই
        let base = await Jimp.read(templatePath);
        base.resize(1080, 2400); // তোমার ছবির সাইজ

        // প্রোফাইল ডাউনলোড
        const res = await axios.get(avatarUrl, { responseType: "arraybuffer" });
        let avatar = await Jimp.read(Buffer.from(res.data));

        // --- ছোট গোল প্রোফাইল - ঠিক তোমার ছবির জায়গায় ---
        let circle = avatar.clone();
        circle.cover(280, 280);
        circle.circle();
        // X = মাঝখানে, Y = উপরে থেকে 730px - তোমার ছবির মতো
        base.composite(circle, (1080 - 280) / 2, 730);

        // --- নাম - প্রোফাইলের নিচে ---
        const fontName = await Jimp.loadFont(Jimp.FONT_SANS_64_WHITE);
        let showName = name;
        if (showName.length > 22) showName = showName.slice(0, 22) + "...";
        const nameW = Jimp.measureText(fontName, showName);
        base.print(fontName, (1080 - nameW) / 2, 1040, showName);

        // --- টাইম 2:00:00 - নামের নিচে ---
        const fontTime = await Jimp.loadFont(Jimp.FONT_SANS_32_WHITE);
        const timeTxt = "2:00:00";
        const timeW = Jimp.measureText(fontTime, timeTxt);
        base.print(fontTime, (1080 - timeW) / 2, 1140, timeTxt);

        // --- ব্যাকগ্রাউন্ড কালার - তার প্রোফাইলের সাথে মিলবে ---
        // টেমপ্লেটের উপর হালকা করে তার প্রোফাইলের কালার মিক্স করা
        // চাইলে এই অংশটা বাদ দিতে পারো, টেমপ্লেটের কালারই থাকবে

        await base.writeAsync(outPath);

        return api.sendMessage(
          { body: "", attachment: fs.createReadStream(outPath) },
          event.threadID,
          () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
          event.messageID
        );
      } catch (e) {
        console.log("SS ERROR:", e);
        return api.sendMessage("❌ SS Error: " + e.message, event.threadID, event.messageID);
      }
    }

    // ===== ss https://... ওয়েবসাইট SS - আগেরটা =====
    const url = args[0];
    const device = args[1] || "iphone";
    if (!url) return api.sendMessage("⚠️ Please provide a valid URL\nবা লিখো: ss @mention", event.threadID, event.messageID);
    try {
      const loading = await api.sendMessage("⏳ Processing request...", event.threadID, event.messageID);
      const cacheDir = path.join(__dirname, "cache");
      if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir, { recursive: true });
      const filePath = path.join(cacheDir, `ss_${Date.now()}.png`);
      const screenshot = await axios.get(`https://render-puppeteer-test-sspb.onrender.com/ss?url=${encodeURIComponent(url)}&device=${device}`, { responseType: "arraybuffer" });
      fs.writeFileSync(filePath, Buffer.from(screenshot.data));
      const certCheck = new Promise((resolve) => {
        try {
          const req = https.get(url, (res) => {
            const cert = res.socket.getPeerCertificate();
            if (!cert || Object.keys(cert).length === 0) return resolve("❌ SSL Check Failed");
            const now = new Date(); const from = new Date(cert.valid_from); const to = new Date(cert.valid_to);
            resolve(now >= from && now <= to ? "✔ SSL Valid" : "❌ SSL Check Failed");
          });
          req.on("error", () => resolve("❌ SSL Check Failed"));
        } catch { resolve("❌ SSL Check Failed"); }
      });
      const certStatus = await certCheck;
      api.unsendMessage(loading.messageID);
      const msg = `🪄 𝆠፝𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑 ━━━━━━━━━━━━━━━━━━ 📱 𝗗𝗘𝗩𝗜𝗖𝗘 ▸ ${device.toUpperCase()} 🌐 𝗦𝗧𝗔𝗧𝗨𝗦 𝗖𝗢𝗗𝗘 ▸ ${screenshot.status || 200} (𝗢𝗞) 🔒 𝗦𝗦𝗟 𝗖𝗛𝗘𝗖𝗞 ▸ ${certStatus} ⚙️ 𝗣𝗥𝗢𝗖𝗘𝗦𝗦 ▸ 𝗖𝗼𝗺𝗽𝗹𝗲𝘁𝗲𝗱 𝗦𝘂𝗰𝗰𝗲𝘀𝘀𝗳𝘂𝗹𝗹𝘆 ✔ 𝗥𝗲𝗾𝘂𝗲𝘀𝘁 𝗘𝘅𝗲𝗰𝘂𝘁𝗲𝗱 ✔ 𝗥𝗲𝘀𝗽𝗼𝗻𝘀𝗲 𝗥𝗲𝗰𝗲𝗶𝘃𝗲𝗱 ⚠ 𝗦𝗲𝗰𝘂𝗿𝗶𝘁𝘆 𝗟𝗮𝘆𝗲𝗿 𝗜𝘀𝘀𝘂𝗲 𝗗𝗲𝘁𝗲𝗰𝘁𝗲𝗱 (𝗦𝗦𝗟) ━━━━━━━━━━━━━━━━━━ ⎯͢⎯⃝👑𝗡𝗜𝗝𝗛𝗨𝗠 𝗕𝗢𝗧⎯͢⎯⃝🔋 ━━━━━━━━━━━━━━━━━━ 📸 𝗦𝗖𝗥𝗘𝗘𝗡𝗦𝗛𝗢𝗧 𝗥𝗘𝗦𝗨𝗟𝗧 🔗 ${url}`;
      api.sendMessage({ body: msg, attachment: fs.createReadStream(filePath) }, event.threadID, () => { if (fs.existsSync(filePath)) fs.unlinkSync(filePath); }, event.messageID);
    } catch (err) { console.log(err); api.sendMessage("❌ Screenshot failed. Try again.", event.threadID, event.messageID); }
  },

  onChat: async function ({ api, event, args }) {
    const body = (event.body || "").trim().toLowerCase();
    if (!body.startsWith("ss")) return;
    if (!event.mentions || Object.keys(event.mentions).length === 0) return;
    return this.onStart({ api, event, args: [] });
  },
  run: async function (data) { return module.exports.onStart(data); }
};
