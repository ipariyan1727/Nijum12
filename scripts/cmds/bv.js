const fs = require("fs-extra");
const path = require("path");
const { EdgeTTS } = require("edge-tts");

module.exports = {
  config: {
    name: "bv",
    version: "3.0 - HUMAN VOICE",
    author: "ARIYAN",
    countDown: 5,
    role: 0,
    category: "voice"
  },
  onStart: async function ({ api, event, args }) {
    const text = args.join(" ");
    if (!text) return api.sendMessage("বস এইভাবে দাও 🥺\n\nbv আমি তোমাকে ভালোবাসি জান", event.threadID);

    const msg = await api.sendMessage(`🎙️ মানুষের মতো ভয়েস বানাচ্ছি...\n"${text}"`, event.threadID);

    try {
      const filePath = path.join(__dirname, "cache", `bv_${Date.now()}.mp3`);
      await fs.ensureDir(path.join(__dirname, "cache"));

      // বাংলাদেশি মেয়ের আসল ভয়েস - Nabanita
      const tts = new EdgeTTS({
        voice: "bn-BD-NabanitaNeural",
        rate: "-5%",   // একটু আস্তে, মিষ্টি লাগবে
        pitch: "+5Hz"  // মেয়েদের মতো মিষ্টি গলা
      });

      await tts.synthesize(text, filePath);

      api.unsendMessage(msg.messageID);
      return api.sendMessage({
        body: `🎙️ ${text} ❤️`,
        attachment: fs.createReadStream(filePath)
      }, event.threadID, () => fs.unlinkSync(filePath));

    } catch(e) {
      console.log(e);
      return api.sendMessage("❌ বস নেট স্লো, আবার দাও", event.threadID);
    }
  }
};
