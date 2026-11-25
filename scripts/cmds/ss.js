const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");
const https = require("https");
const Jimp = require("jimp");

module.exports = {
  config: {
    name: "ss",
    version: "7.1",
    author: "𝆠፝𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
    role: 0,
    description: "Profile SS - Mention Profile",
    prefix: true,
    category: "utilities",
    cooldowns: 6
  },

  onStart: async function ({ api, event, args }) {
    // ===== ss @mention =====
    if (event.mentions && Object.keys(event.mentions).length > 0) {
      const mentionedUID = Object.keys(event.mentions)[0];
      let name = event.mentions[mentionedUID];
      let avatarUrl = null;
      let friendCount = null;

      try {
        const info = await api.getUserInfo(mentionedUID);
        if (info && info[mentionedUID]) {
          const u = info[mentionedUID];
          name = u.name; // তার নাম - ১০০% তারটা
          avatarUrl = u.thumbSrc; // তার প্রোফাইল - ১০০% তারটা
          // ফেসবুক যদি ফ্রেন্ড সংখ্যা দেয়, তাইলে ওইটাই নিবে
          if (u.friendCount) friendCount = u.friendCount;
          if (u.friends) friendCount = u.friends;
          if (u.followerCount) friendCount = u.followerCount;
        }
      } catch (e) {}

      if (!avatarUrl) return api.sendMessage("❌ প্রোফাইল পাওয়া যায় নাই", event.threadID, event.messageID);

      try {
        const cacheDir = path.join(__dirname, "cache");
        if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir, { recursive: true });
        const outPath = path.join(cacheDir, `ss_profile_${mentionedUID}.png`);

        const res = await axios.get(avatarUrl, { responseType: "arraybuffer" });
        let avatar = await Jimp.read(Buffer.from(res.data));

        const W = 1080, H = 2100;
        let base = new Jimp(W, H, 0xffffffff);

        const fontTop = await Jimp.loadFont(Jimp.FONT_SANS_32_BLACK);
        base.print(fontTop, 30, 20, "12:56");

        // উপরে তার নাম
        const fontBar = await Jimp.loadFont(Jimp.FONT_SANS_64_BLACK);
        let barName = name.toUpperCase();
        if (barName.length > 14) barName = barName.slice(0, 14) + "...";
        const barW = Jimp.measureText(fontBar, barName);
        base.print(fontBar, (W - barW) / 2, 100, barName);
        base.print(fontBar, 30, 100, "<");

        // কভার - তার প্রোফাইল দিয়াই
        let cover = avatar.clone();
        cover.cover(W, 750);
        cover.blur(2);
        base.composite(cover, 0, 190);

        // গোল প্রোফাইল - তারটা
        let circle = avatar.clone();
        circle.cover(380, 380);
        circle.circle();
        const pX = (W - 380) / 2;
        const pY = 700;
        let border = new Jimp(400, 400, 0xffffffff);
        border.circle();
        base.composite(border, pX - 10, pY - 10);
        base.composite(circle, pX, pY);

        // বড় নাম - তারটা
        const fontName = await Jimp.loadFont(Jimp.FONT_SANS_64_BLACK);
        let showName = name.toUpperCase();
        const nameW = Jimp.measureText(fontName, showName);
        base.print(fontName, (W - nameW) / 2, 1130, showName);

        // ফ্রেন্ড - তারটা যদি পাওয়া যায়, না পাইলে UID দেখাবে
        const fontFriends = await Jimp.loadFont(Jimp.FONT_SANS_32_BLACK);
        let frTxt = "";
        if (friendCount) frTxt = friendCount + " friends";
        else frTxt = "ID: " + mentionedUID; // ভুল ফ্রেন্ড সংখ্যা দেখাবো না
        const frW = Jimp.measureText(fontFriends, frTxt);
        base.print(fontFriends, (W - frW) / 2, 1220, frTxt);

        // বাটন
        let blueBtn = new Jimp(480, 100, 0x1877f2ff);
        base.composite(blueBtn, 50, 1450);
        const fontBtnW = await Jimp.loadFont(Jimp.FONT_SANS_32_WHITE);
        base.print(fontBtnW, 120, 1480, "Add to story");
        let grayBtn = new Jimp(480, 100, 0xe4e6ebff);
        base.composite(grayBtn, 550, 1450);
        const fontBtnB = await Jimp.loadFont(Jimp.FONT_SANS_32_BLACK);
        base.print(fontBtnB, 640, 1480, "Edit profile");

        const fontLock = await Jimp.loadFont(Jimp.FONT_SANS_32_BLACK);
        base.print(fontLock, 150, 1620, "You locked your profile");
        base.print(fontLock, 150, 1670, "Learn more");
        base.print(fontLock, 150, 1830, "All");
        base.print(fontLock, 450, 1830, "Photos");
        base.print(fontLock, 800, 1830, "Reels");
        let line = new Jimp(300, 8, 0x1877f2ff);
        base.composite(line, 100, 1900);
        base.print(fontLock, 40, 1960, "Personal details");

        await base.writeAsync(outPath);
        return api.sendMessage(
          { body: "", attachment: fs.createReadStream(outPath) },
          event.threadID,
          () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); },
          event.messageID
        );
      } catch (e) {
        console.log(e);
        return api.sendMessage("❌ SS Error: " + e.message, event.threadID, event.messageID);
      }
    }

    // ===== ss https://... =====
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
