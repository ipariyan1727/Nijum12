const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");
const https = require("https");
const Jimp = require("jimp");

module.exports = {
  config: {
    name: "ss",
    version: "6.1",
    author: "𝆠፝𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
    role: 0,
    description: "Website SS + Mention Call SS",
    prefix: true,
    category: "utilities",
    cooldowns: 6
  },

  onStart: async function ({ api, event, args }) {
    if (event.mentions && Object.keys(event.mentions).length > 0) {
      const mentionedUID = Object.keys(event.mentions)[0];
      let name = event.mentions[mentionedUID];
      let avatarUrl = null;
      try {
        const info = await api.getUserInfo(mentionedUID);
        if (info && info[mentionedUID]) {
          name = info[mentionedUID].name;
          avatarUrl = info[mentionedUID].thumbSrc;
        }
      } catch (e) {}

      if (!avatarUrl) return api.sendMessage("❌ প্রোফাইল পাওয়া যায় নাই", event.threadID, event.messageID);

      try {
        const cacheDir = path.join(__dirname, "cache");
        if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir, { recursive: true });
        const outPath = path.join(cacheDir, `ss_call_${mentionedUID}.png`);

        const res = await axios.get(avatarUrl, { responseType: "arraybuffer" });
        let avatar = await Jimp.read(Buffer.from(res.data));

        const W = 1080, H = 1920;
        let base = new Jimp(W, H, 0x000000ff);

        // ব্যাকগ্রাউন্ড - প্রোফাইলের কালার দিয়া ব্লার
        let bg = avatar.clone();
        bg.cover(W, H);
        bg.blur(80);
        bg.brightness(-0.25);
        base.composite(bg, 0, 0);
        let dark = new Jimp(W, H, 0x00000055);
        base.composite(dark, 0, 0);

        // উপরে টাইম
        const fontSmall = await Jimp.loadFont(Jimp.FONT_SANS_32_WHITE);
        base.print(fontSmall, 40, 30, "12:36");

        // মাঝখানে ছোট গোল প্রোফাইল
        let circle = avatar.clone();
        circle.cover(280, 280);
        circle.circle();
        const pX = (W - 280) / 2;
        const pY = 650;
        base.composite(circle, pX, pY);

        // নাম
        const fontName = await Jimp.loadFont(Jimp.FONT_SANS_64_WHITE);
        let showName = name;
        if (showName.length > 22) showName = showName.slice(0, 22) + "...";
        const nameW = Jimp.measureText(fontName, showName);
        base.print(fontName, (W - nameW) / 2, 960, showName);

        // টাইম
        const fontTime = await Jimp.loadFont(Jimp.FONT_SANS_32_WHITE);
        const timeTxt = "2:00:00";
        const timeW = Jimp.measureText(fontTime, timeTxt);
        base.print(fontTime, (W - timeW) / 2, 1060, timeTxt);

        // ===== কল বাটন - এইবার ১০০% দেখা যাবে =====
        const fontBtn = await Jimp.loadFont(Jimp.FONT_SANS_32_WHITE);
        const btnY = 1650; // নিচে
        // [x-পজিশন, কালার, ভিতরের লেখা]
        const btns = [
          { x: W/2 - 320, color: 0x4a4a4aff, txt: "VID" },  // ভিডিও
          { x: W/2 - 160, color: 0x4a4a4aff, txt: "MIC" },  // মাইক
          { x: W/2,      color: 0x4a4a4aff, txt: "FX" },   // ইফেক্ট
          { x: W/2 + 160, color: 0x4a4a4aff, txt: "SPK" }, // স্পিকার
          { x: W/2 + 320, color: 0xe53935ff, txt: "END" }, // কাটা - লাল
        ];

        for (const b of btns) {
          // গোল বাটন বানানো
          let btn = new Jimp(130, 130, b.color);
          btn.circle();
          base.composite(btn, b.x - 65, btnY - 65);
          // ভিতরে লেখা
          const tw = Jimp.measureText(fontBtn, b.txt);
          base.print(fontBtn, b.x - tw/2, btnY - 16, b.txt);
        }

        // নিচে ছোট লেখা - সেম মেসেঞ্জার
        const fontDown = await Jimp.loadFont(Jimp.FONT_SANS_16_WHITE);
        base.print(fontDown, W/2 - 80, btnY + 90, "Messenger Call");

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
      const msg = `🪄 𝆠፝𝐈𝐏-𝐀𝐑𝐈𝐘𝐀𝐍 👑 ━━━━━━━━━━━━━━━━━━ 📱 𝗗𝗘𝗩𝗜𝗖𝗘 ▸ ${device.toUpperCase()} 🌐 𝗦𝗧𝗔𝗧𝗨𝗦 𝗖𝗢𝗗𝗘 ▸ ${screenshot.status || 200} (𝗢𝗞) 🔒 𝗦𝗦𝗟 𝗖𝗛𝗘𝗖𝗞 ▸ ${certStatus} ⚙️ 𝗣𝗥𝗢𝗖𝗘𝗦𝗦 ▸ 𝗖𝗼𝗺𝗽𝗹𝗲𝘁𝗲𝗱 𝗦𝘂𝗰𝗰𝗲𝘀𝘀𝗳𝘂𝗹𝗹𝘆 ✔ 𝗥𝗲𝗾𝘂𝗲𝘀𝘁 𝗘𝘅𝗲𝗰𝘂𝘁𝗲𝗱 ✔ 𝗥𝗲𝘀𝗽𝗼𝗻𝘀𝗲 𝗥𝗲𝗰𝗲𝗶𝘃𝗲𝗱 ⚠ 𝗦𝗲𝗰𝘂𝗿𝗶𝘁𝘆 𝗟𝗮𝘆𝗲𝗿 𝗜𝘀𝘀𝘂𝗲 𝗗𝗲𝘁𝗲𝗰𝘁𝗲𝗱 (𝗦𝗦𝗟) ━━━━━━━━━━━━━━━━━━ ⎯͢⎯⃝👑𝗡𝗜𝗝𝗛𝗨𝗠 𝗕𝗢𝗧⎯͢⎯⃝🔋 ━━━━━━━━━━━━━━━━━━ 📸 𝗦𝗖𝗥𝗘𝗘𝗡𝗦𝗛𝗢𝗧 𝗥𝗘𝗦𝗨𝗟𝗧 🔗 ${url}`;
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
