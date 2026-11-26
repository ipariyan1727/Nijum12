const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "bv",
    aliases: ["gv", "cute", "bby"],
    version: "4.0",
    author: "ARIYAN",
    countDown: 5,
    role: 0,
    description: "আসল মেয়ের মতো কিউট ভয়েস - রোবট না",
    category: "media",
    guide: "{pn} <যা বলতে চাও>"
  },
  onStart: async function ({ api, event, args, message }) {
    let text = args.join(" ").trim();
    if (!text) return message.reply("❌ কি বলবো বস? লিখো:\n\nbv আমি তোমাকে ভালোবাসি");

    // মেয়েদের মতো সবচেয়ে ন্যাচারাল ভয়েস
    let voice = "bn-IN-TanishaaNeural"; // বাংলা মেয়ের ভয়েস
    let lang = "bn";
    if (text.toLowerCase().startsWith("en ")) { voice = "en-US-AriaNeural"; lang = "en"; text = text.slice(3); }
    else if (text.toLowerCase().startsWith("hi ")) { voice = "hi-IN-SwaraNeural"; lang = "hi"; text = text.slice(3); }

    const cacheDir = path.join(__dirname, "cache");
    const audioPath = path.join(cacheDir, `${Date.now()}_bv.mp3`);
    await fs.ensureDir(cacheDir);
    const waitMsg = await message.reply("🔄 | কিউট মেয়ের ভয়েস বানাচ্ছি... 🥺💖");

    try {
      // ১. Neural ভয়েস - সবচেয়ে মানুষের মতো
      const url = `https://api.siputzx.my.id/api/tools/tts?text=${encodeURIComponent(text)}&voice=${voice}`;
      const res = await axios.get(url, { responseType: "arraybuffer", timeout: 40000, validateStatus: () => true });
      let audioData = null;
      if (res.data && res.data.length > 2000) audioData = Buffer.from(res.data);

      // ২. যদি না হয়, তাইলে ২য় Neural API
      if (!audioData) {
        const url2 = `https://ttsmp3.com/makemp3_new.php`;
        const r2 = await axios.post(url2, new URLSearchParams({ msg: text, lang: voice, source: "ttsmp3" }), { responseType: "arraybuffer", timeout: 30000 });
        if (r2.data && r2.data.length > 2000) audioData = Buffer.from(r2.data);
      }

      if (!audioData) return message.reply("❌ ভয়েস বানানো যায় নাই বস, আবার চেষ্টা করো");

      await fs.writeFile(audioPath, audioData);
      await message.reply({ body: `🥺💖 | শুনো বস, আমি বললাম: "${text}"\n\n» 👑 ARIYAN`, attachment: fs.createReadStream(audioPath) });
    } catch (e) {
      return message.reply(`❌ হয় নাই বস: ${e.message}`);
    } finally {
      try { if (waitMsg?.messageID) await api.unsendMessage(waitMsg.messageID); } catch {}
      setTimeout(() => { if (fs.existsSync(audioPath)) fs.unlinkSync(audioPath); }, 10000);
    }
  }
};
