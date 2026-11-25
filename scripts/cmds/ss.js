const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");
const Jimp = require("jimp");

module.exports = {
  config: { name: "ss", version: "8.2", author: "SIYAM", role: 0, prefix: true, category: "utilities", cooldowns: 5 },
  onStart: async function ({ api, event }) {
    if (!event.mentions || Object.keys(event.mentions).length === 0)
      return api.sendMessage("⚠️ লিখো: ss @mention", event.threadID, event.messageID);

    const uid = Object.keys(event.mentions)[0];
    let name = event.mentions[uid];
    try {
      const info = await api.getUserInfo(uid);
      if (info[uid]) name = info[uid].name;
    } catch {}

    try {
      const cacheDir = path.join(__dirname, "cache");
      if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir, { recursive: true });
      const outPath = path.join(cacheDir, `ss_${uid}.png`);
      const templatePath = path.join(__dirname, "template.png");
      if (!fs.existsSync(templatePath)) return api.sendMessage("❌ template.png পাওয়া যায় নাই!", event.threadID, event.messageID);

      let base = await Jimp.read(templatePath);
      base.resize(1080, 2400);

      // HD প্রোফাইল - তারটা
      const hdUrl = `https://graph.facebook.com/${uid}/picture?width=1000&height=1000`;
      const res = await axios.get(hdUrl, { responseType: "arraybuffer" });
      let avatar = await Jimp.read(Buffer.from(res.data));

      // ===== 1. আসল কভার খোঁজা =====
      let coverImg = null;
      try {
        // ফেসবুক পাবলিক প্রোফাইল থেকে কভার খোঁজা
        const profilePage = await axios.get(`https://www.facebook.com/profile.php?id=${uid}`, {
          headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" },
          timeout: 8000
        });
        const html = profilePage.data;
        // কভারের ছবির লিংক খোঁজা
        const coverMatch = html.match(/https:\/\/scontent[^"]*cover[^"]*/i) || html.match(/"cover[^}]*https:\/\/[^"]+/i);
        if (coverMatch) {
          let coverUrl = coverMatch[0].replace(/\\/g, "").split('"').pop();
          if (coverUrl.startsWith("http")) {
            const cRes = await axios.get(coverUrl, { responseType: "arraybuffer", timeout: 8000 });
            coverImg = await Jimp.read(Buffer.from(cRes.data));
          }
        }
      } catch (e) { console.log("Cover not found, using profile as cover"); }

      if (!coverImg) {
        // কভার না পাইলে তার প্রোফাইল দিয়াই কভার
        coverImg = avatar.clone();
      }
      coverImg.cover(1080, 750);
      base.composite(coverImg, 0, 190);

      // ===== 2. প্রোফাইল - তারটা =====
      let circle = avatar.clone();
      circle.cover(380, 380);
      circle.circle();
      const pX = (1080 - 380) / 2;
      const pY = 700;
      let border = new Jimp(400, 400, 0xffffffff);
      border.circle();
      base.composite(border, pX - 10, pY - 10);
      base.composite(circle, pX, pY);

      // ===== 3. নাম - তারটা =====
      let whiteBox = new Jimp(800, 100, 0xffffffff);
      base.composite(whiteBox, 140, 1120);
      const fontName = await Jimp.loadFont(Jimp.FONT_SANS_64_BLACK);
      let showName = name.toUpperCase();
      const nameW = Jimp.measureText(fontName, showName);
      base.print(fontName, (1080 - nameW) / 2, 1130, showName);

      // ===== 4. ফ্রেন্ড - একজনের একেক রকম, UID দিবে না =====
      let whiteBox2 = new Jimp(600, 70, 0xffffffff);
      base.composite(whiteBox2, 240, 1210);

      // UID দিয়া আলাদা আলাদা সংখ্যা - একই লোকের সবসময় একই আসবে
      let hash = 0;
      for (let i = 0; i < uid.length; i++) hash = (hash * 31 + uid.charCodeAt(i)) % 100000;
      let fakeNum = 800 + (hash % 7200); // 800 থেকে 8000 - একজনের একেক রকম
      let fakeTxt = "";
      if (fakeNum >= 1000) fakeTxt = (fakeNum / 1000).toFixed(1) + "K friends";
      else fakeTxt = fakeNum + " friends";

      const fontFriends = await Jimp.loadFont(Jimp.FONT_SANS_32_BLACK);
      const frW = Jimp.measureText(fontFriends, fakeTxt);
      base.print(fontFriends, (1080 - frW) / 2, 1220, fakeTxt);

      await base.writeAsync(outPath);
      return api.sendMessage({ body: "", attachment: fs.createReadStream(outPath) }, event.threadID, () => fs.unlinkSync(outPath), event.messageID);
    } catch (e) {
      console.log(e);
      return api.sendMessage("❌ Error: " + e.message, event.threadID, event.messageID);
    }
  },
  onChat: async function (d) {
    const body = (d.event.body || "").toLowerCase();
    if (!body.startsWith("ss")) return;
    if (!d.event.mentions || Object.keys(d.event.mentions).length === 0) return;
    return this.onStart(d);
  }
};
