const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");
const https = require("https");

module.exports = {
  config: {
    name: "ss",
    version: "2.0",
    author: "𝆠፝𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
    role: 0,
    description: "Website SS + Mention Profile Call SS",
    prefix: true,
    category: "utilities",
    cooldowns: 6
  },

  onStart: async function ({ api, event, args }) {
    // ===== 1. MENTION SS - ss @mention =====
    if (event.mentions && Object.keys(event.mentions).length > 0) {
      const mentionedUID = Object.keys(event.mentions)[0];

      // যাকে মেনশন দিবা তার নাম + প্রোফাইল অটো - কোথাও নাম ফিক্সড নাই
      let name = event.mentions[mentionedUID];
      let avatarUrl = null;

      try {
        const info = await api.getUserInfo(mentionedUID);
        if (info && info[mentionedUID]) {
          name = info[mentionedUID].name; // অটো নাম
          avatarUrl = info[mentionedUID].thumbSrc; // অটো প্রোফাইল
        }
      } catch (e) {}

      const time = "2:00:00"; // ২ ঘন্টা ফিক্সড
      const msg = `📞 ${name}\n⏱️ ${time}`;

      if (avatarUrl) {
        try {
          const cacheDir = path.join(__dirname, "cache");
          if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir, { recursive: true });
          const filePath = path.join(cacheDir, `ss_profile_${mentionedUID}.jpg`);
          const res = await axios.get(avatarUrl, { responseType: "arraybuffer" });
          fs.writeFileSync(filePath, Buffer.from(res.data));
          return api.sendMessage(
            { body: msg, attachment: fs.createReadStream(filePath) },
            event.threadID,
            () => { if (fs.existsSync(filePath)) fs.unlinkSync(filePath); },
            event.messageID
          );
        } catch (e) {
          return api.sendMessage(msg, event.threadID, event.messageID);
        }
      }
      return api.sendMessage(msg, event.threadID, event.messageID);
    }

    // ===== 2. WEBSITE SS - আগের কোড যেমন ছিলো =====
    const url = args[0];
    const device = args[1] || "iphone";
    if (!url) {
      return api.sendMessage("⚠️ Please provide a valid URL\nবা লিখো: ss @mention", event.threadID, event.messageID);
    }

    try {
      const loading = await api.sendMessage("⏳ Processing request...", event.threadID, event.messageID);
      const cacheDir = path.join(__dirname, "cache");
      if (!fs.existsSync(cacheDir)) {
        fs.mkdirSync(cacheDir, { recursive: true });
      }
      const filePath = path.join(cacheDir, `ss_${Date.now()}.png`);
      const screenshot = await axios.get(
        `https://render-puppeteer-test-sspb.onrender.com/ss?url=${encodeURIComponent(url)}&device=${device}`,
        { responseType: "arraybuffer" }
      );
      fs.writeFileSync(filePath, Buffer.from(screenshot.data));

      const certCheck = new Promise((resolve) => {
        try {
          const req = https.get(url, (res) => {
            const cert = res.socket.getPeerCertificate();
            if (!cert || Object.keys(cert).length === 0) {
              return resolve("❌ SSL Check Failed");
            }
            const now = new Date();
            const from = new Date(cert.valid_from);
            const to = new Date(cert.valid_to);
            if (now >= from && now <= to) {
              resolve("✔ SSL Valid");
            } else {
              resolve("❌ SSL Check Failed");
            }
          });
          req.on("error", () => resolve("❌ SSL Check Failed"));
        } catch {
          resolve("❌ SSL Check Failed");
        }
      });
      const certStatus = await certCheck;
      api.unsendMessage(loading.messageID);
      const msg = `🪄 𝆠፝𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑 ━━━━━━━━━━━━━━━━━━ 📱 𝗗𝗘𝗩𝗜𝗖𝗘 ▸ ${device.toUpperCase()} 🌐 𝗦𝗧𝗔𝗧𝗨𝗦 𝗖𝗢𝗗𝗘 ▸ ${screenshot.status || 200} (𝗢𝗞) 🔒 𝗦𝗦𝗟 𝗖𝗛𝗘𝗖𝗞 ▸ ${certStatus} ⚙️ 𝗣𝗥𝗢𝗖𝗘𝗦𝗦 ▸ 𝗖𝗼𝗺𝗽𝗹𝗲𝘁𝗲𝗱 𝗦𝘂𝗰𝗰𝗲𝘀𝘀𝗳𝘂𝗹𝗹𝘆 ✔ 𝗥𝗲𝗾𝘂𝗲𝘀𝘁 𝗘𝘅𝗲𝗰𝘂𝘁𝗲𝗱 ✔ 𝗥𝗲𝘀𝗽𝗼𝗻𝘀𝗲 𝗥𝗲𝗰𝗲𝗶𝘃𝗲𝗱 ⚠ 𝗦𝗲𝗰𝘂𝗿𝗶𝘁𝘆 𝗟𝗮𝘆𝗲𝗿 𝗜𝘀𝘀𝘂𝗲 𝗗𝗲𝘁𝗲𝗰𝘁𝗲𝗱 (𝗦𝗦𝗟) ━━━━━━━━━━━━━━━━━━ ⎯͢⎯⃝👑𝗡𝗜𝗝𝗛𝗨𝗠 𝗕𝗢𝗧⎯͢⎯⃝🔋 ━━━━━━━━━━━━━━━━━━ 📸 𝗦𝗖𝗥𝗘𝗘𝗡𝗦𝗛𝗢𝗧 𝗥𝗘𝗦𝗨𝗟𝗧 🔗 ${url}`;
      api.sendMessage(
        { body: msg, attachment: fs.createReadStream(filePath) },
        event.threadID,
        () => { if (fs.existsSync(filePath)) fs.unlinkSync(filePath); },
        event.messageID
      );
    } catch (err) {
      console.log(err);
      api.sendMessage("❌ Screenshot failed. Try again.", event.threadID, event.messageID);
    }
  },

  onChat: async function ({ api, event, args }) {
    // ss @mention লিখলেই চলবে, prefix ছাড়াও
    const body = (event.body || "").trim().toLowerCase();
    if (!body.startsWith("ss")) return;
    if (!event.mentions || Object.keys(event.mentions).length === 0) return;
    return this.onStart({ api, event, args: [] });
  },

  run: async function (data) {
    return module.exports.onStart(data);
  }
};
