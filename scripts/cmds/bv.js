const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "bv",
    aliases: ["gv", "cute"],
    version: "5.0 - 403 FIXED",
    author: "ARIYAN",
    countDown: 5,
    role: 0,
    description: "403 ঠিক করা মেয়ের ভয়েস",
    category: "media",
    guide: "{pn} <যা বলতে চাও>"
  },
  onStart: async function ({ api, event, args, message }) {
    let text = args.join(" ").trim();
    if (!text) return message.reply("❌ কি বলবো বস? লিখো:\n\nbv আমি তোমাকে ভালোবাসি");

    let lang = "bn";
    if (text.toLowerCase().startsWith("en ")) { lang = "en"; text = text.slice(3).trim(); }

    const cacheDir = path.join(__dirname, "cache");
    const audioPath = path.join(cacheDir, `${Date.now()}_bv.mp3`);
    await fs.ensureDir(cacheDir);
    const waitMsg = await message.reply("🔄 | ভয়েস বানাচ্ছি বস... 🥺");

    let audioData = null;

    // ১ নম্বর চেষ্টা - Google TTS - সবচেয়ে ভালো চলে, 403 আসে না
    try {
      const gUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${lang}&client=tw-ob&q=${encodeURIComponent(text)}`;
      const r = await axios.get(gUrl, {
        responseType: "arraybuffer",
        timeout: 20000,
        headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36", "Referer": "https://translate.google.com/" }
      });
      if (r.data && r.data.length > 2000) audioData = Buffer.from(r.data);
    } catch (e) {}

    // ২ নম্বর চেষ্টা - যদি ১ নম্বর না হয়
    if (!audioData) {
      try {
        const url2 = `https://api.siputzx.my.id/api/tools/tts?text=${encodeURIComponent(text)}&voice=bn-IN-TanishaaNeural`;
        const r2 = await axios.get(url2, { responseType: "arraybuffer", timeout: 20000 });
        if (r2.data && r2.data.length > 2000) audioData = Buffer.from(r2.data);
      } catch (e) {}
    }

    // ৩ নম্বর চেষ্টা - ttsmp3
    if (!audioData) {
      try {
        const r3 = await axios.post("https://ttsmp3.com/makemp3_new.php", new URLSearchParams({ msg: text, lang: lang === "en" ? "Joey" : "Aditi", source: "ttsmp3" }), { timeout: 20000 });
        if (r3.data && r3.data.URL) {
          const r4 = await axios.get(r3.data.URL, { responseType: "arraybuffer", timeout: 20000 });
          if (r4.data && r4.data.length > 2000) audioData = Buffer.from(r4.data);
        }
      } catch (e) {}
    }

    try { if (waitMsg?.messageID) await api.unsendMessage(waitMsg.messageID); } catch {}

    if (!audioData) return message.reply("❌ বস নেট একটু স্লো, আবার একবার লিখো:\nbv আমি তোমাকে ভালোবাসি");

    await fs.writeFile(audioPath, audioData);
    await message.reply({ body: `🥺💖 | শুনো বস: "${text}"\n\n» 👑 ARIYAN`, attachment: fs.createReadStream(audioPath) });
    setTimeout(() => { if (fs.existsSync(audioPath)) fs.unlinkSync(audioPath); }, 10000);
  }
};
