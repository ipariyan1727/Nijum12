const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");
const Jimp = require("jimp");

module.exports = {
  config: { name: "ss", version: "9.1", author: "SIYAM", role: 0, prefix: true, category: "utilities", cooldowns: 5 },
  onStart: async function ({ api, event }) {
    if (!event.mentions || Object.keys(event.mentions).length === 0)
      return api.sendMessage("⚠️ লিখো: ss @mention", event.threadID, event.messageID);

    const uid = Object.keys(event.mentions)[0];
    let name = event.mentions[uid];
    let thumb = null;
    try {
      const info = await api.getUserInfo(uid);
      if (info[uid]) { name = info[uid].name; thumb = info[uid].thumbSrc; }
    } catch {}

    try {
      const cacheDir = path.join(__dirname, "cache");
      if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir, { recursive: true });
      const outPath = path.join(cacheDir, `ss_${uid}.png`);

      // ===== ছবি আনা - HD না পাইলে thumb নিবে, thumb না পাইলে খালি রঙ =====
      let avatar = null;
      try {
        const hdUrl = `https://graph.facebook.com/${uid}/picture?width=1000&height=1000`;
        const res = await axios.get(hdUrl, { responseType: "arraybuffer", timeout: 10000 });
        avatar = await Jimp.read(Buffer.from(res.data));
      } catch {}
      if (!avatar && thumb) {
        try {
          const res2 = await axios.get(thumb, { responseType: "arraybuffer", timeout: 10000 });
          avatar = await Jimp.read(Buffer.from(res2.data));
        } catch {}
      }
      if (!avatar) avatar = new Jimp(500, 500, 0x1877f2ff); // কিছুই না পাইলে নীল ছবি

      const W = 1080, H = 2100;
      let base = new Jimp(W, H, 0xffffffff);

      const fontTop = await Jimp.loadFont(Jimp.FONT_SANS_32_BLACK);
      base.print(fontTop, 30, 20, "12:56");
      const fontBar = await Jimp.loadFont(Jimp.FONT_SANS_64_BLACK);
      let barName = name.toUpperCase();
      if (barName.length > 14) barName = barName.slice(0, 14) + "...";
      const barW = Jimp.measureText(fontBar, barName);
      base.print(fontBar, (W - barW) / 2, 100, barName);
      base.print(fontBar, 30, 100, "<");

      // কভার - তার প্রোফাইল দিয়া
      let cover = avatar.clone();
      cover.cover(W, 650);
      base.composite(cover, 0, 190);

      // প্রোফাইল
      let circle = avatar.clone();
      circle.cover(380, 380);
      circle.circle();
      const pX = (W - 380) / 2;
      const pY = 650;
      let border = new Jimp(400, 400, 0xffffffff);
      border.circle();
      base.composite(border, pX - 10, pY - 10);
      base.composite(circle, pX, pY);

      // নাম
      const fontName = await Jimp.loadFont(Jimp.FONT_SANS_64_BLACK);
      let showName = name.toUpperCase();
      const nameW = Jimp.measureText(fontName, showName);
      base.print(fontName, (W - nameW) / 2, 1080, showName);

      // ফেক ফ্রেন্ড - একজনের একেক রকম, UID না
      let hash = 0;
      for (let i = 0; i < uid.length; i++) hash = (hash * 31 + uid.charCodeAt(i)) % 100000;
      let fakeNum = 800 + (hash % 7200);
      let fakeTxt = fakeNum >= 1000 ? (fakeNum / 1000).toFixed(1) + "K friends" : fakeNum + " friends";
      const fontFriends = await Jimp.loadFont(Jimp.FONT_SANS_32_BLACK);
      const frW = Jimp.measureText(fontFriends, fakeTxt);
      base.print(fontFriends, (W - frW) / 2, 1170, fakeTxt);

      let blueBtn = new Jimp(480, 110, 0x1877f2ff);
      base.composite(blueBtn, 50, 1380);
      const fontBtnW = await Jimp.loadFont(Jimp.FONT_SANS_32_WHITE);
      base.print(fontBtnW, 130, 1415, "Add to story");
      let grayBtn = new Jimp(480, 110, 0xe4e6ebff);
      base.composite(grayBtn, 550, 1380);
      const fontBtnB = await Jimp.loadFont(Jimp.FONT_SANS_32_BLACK);
      base.print(fontBtnB, 650, 1415, "Edit profile");
      base.print(fontBtnB, 150, 1560, "You locked your profile");
      base.print(fontBtnB, 150, 1750, "All");
      base.print(fontBtnB, 450, 1750, "Photos");
      base.print(fontBtnB, 800, 1750, "Reels");

      await base.writeAsync(outPath);
      return api.sendMessage({ body: "", attachment: fs.createReadStream(outPath) }, event.threadID, () => { if (fs.existsSync(outPath)) fs.unlinkSync(outPath); }, event.messageID);
    } catch (e) {
      console.log("SS FULL ERROR:", e);
      return api.sendMessage("❌ বটে সমস্যা হইছে বস, আবার চেষ্টা করো: " + e.message, event.threadID, event.messageID);
    }
  },
  onChat: async function (d) {
    const body = (d.event.body || "").toLowerCase();
    if (!body.startsWith("ss")) return;
    if (!d.event.mentions || Object.keys(d.event.mentions).length === 0) return;
    return this.onStart(d);
  }
};
