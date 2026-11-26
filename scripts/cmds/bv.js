const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "bv",
    aliases: ["gv", "cute", "bby"],
    version: "3.0",
    author: "ARIYAN",
    countDown: 5,
    role: 0,
    description: "বাচ্চা মেয়ের মতো কিউট ভয়েস",
    category: "media",
    guide: "{pn} <যা বলতে চাও>\n{pn} আমি তোমাকে ভালোবাসি"
  },
  onStart: async function ({ api, event, args, message }) {
    let text = args.join(" ").trim();
    if (!text) return message.reply("❌ কি বলবো বস? লিখো:\n\nbv আমি তোমাকে ভালোবাসি\n\n» 👑 ARIYAN");

    let voice = "en-US-AnaNeural"; // বাচ্চা মেয়ের ভয়েস
    let lang = "bn";
    if (text.toLowerCase().startsWith("en ")) { voice = "en-US-AnaNeural"; lang = "en"; text = text.slice(3); }
    else if (text.toLowerCase().startsWith("hi ")) { voice = "hi-IN-SwaraNeural"; lang = "hi"; text = text.slice(3); }
    else { voice = "bn-IN-TanishaaNeural"; lang = "bn"; }

    const cacheDir = path.join(__dirname, "cache");
    const audioPath = path.join(cacheDir, `${Date.now()}_bv.mp3`);
    await fs.ensureDir(cacheDir);
    const waitMsg = await message.reply("🔄 | কিউট বাচ্চা মেয়ের ভয়েস বানাচ্ছি... 🥺💖");
    try {
      const url = `https://api.siputzx.my.id/api/tools/tts?text=${encodeURIComponent(text)}&voice=${voice}`;
      const res = await axios.get(url, { responseType: "arraybuffer", timeout: 40000, validateStatus: () => true });
      let audioData = null;
      if (res.data && res.data.length > 1000 && !Buffer.from(res.data).toString().includes("error")) audioData = Buffer.from(res.data);
      if (!audioData) {
        const gUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=${lang}&client=tw-ob`;
        const gRes = await axios.get(gUrl, { responseType: "arraybuffer", timeout: 30000, headers: { "User-Agent": "Mozilla/5.0", "Referer": "https://translate.google.com/" } });
        audioData = Buffer.from(gRes.data);
      }
      await fs.writeFile(audioPath, audioData);
      await message.reply({ body: `🥺💖 | কিউট ভয়েসে বললাম: "${text}"\n\n» 👑 ARIYAN`, attachment: fs.createReadStream(audioPath) });
    } catch (e) {
      return message.reply(`❌ হয় নাই বস: ${e.message}\n\n» 👑 ARIYAN`);
    } finally {
      try { if (waitMsg?.messageID) await api.unsendMessage(waitMsg.messageID); } catch {}
      setTimeout(() => { if (fs.existsSync(audioPath)) fs.unlinkSync(audioPath); }, 10000);
    }
  }
};
