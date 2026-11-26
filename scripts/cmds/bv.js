const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "bv",
    version: "4.0 - REAL BANGLADESHI GIRL",
    author: "ARIYAN",
    countDown: 3,
    role: 0,
    category: "voice"
  },
  onStart: async function ({ api, event, args }) {
    const text = args.join(" ");
    if (!text) return api.sendMessage("বস কিছু লিখো 🥺\nযেমন: bv জান কেমন আছো", event.threadID);
    
    const msg = await api.sendMessage("🎙️ বাংলাদেশি মেয়ের ভয়েস বানাচ্ছি...", event.threadID);
    
    try {
      // বাংলাদেশি মেয়ের ভয়েস - একদম ন্যাচারাল
      const voices = ["bn-BD-NabanitaNeural", "bn-BD-PranhitaNeural", "bn-IN-TanishaaNeural"];
      let audioData = null;

      for (const voice of voices) {
        try {
          const url = `https://api.siputzx.my.id/api/tools/tts?text=${encodeURIComponent(text)}&voice=${voice}`;
          const res = await axios.get(url, { responseType: "arraybuffer", timeout: 25000 });
          if (res.data && res.data.length > 5000) {
            audioData = Buffer.from(res.data);
            console.log(`✅ VOICE OK: ${voice}`);
            break;
          }
        } catch(e) {}
      }

      if (!audioData) return api.sendMessage("❌ বস API অফ আছে, ১ মিনিট পর চেষ্টা করো", event.threadID);

      const filePath = path.join(__dirname, "cache", `bv_${Date.now()}.mp3`);
      await fs.ensureDir(path.join(__dirname, "cache"));
      await fs.writeFile(filePath, audioData);

      api.unsendMessage(msg.messageID);
      return api.sendMessage({ attachment: fs.createReadStream(filePath) }, event.threadID, () => fs.unlinkSync(filePath));
    } catch(e) {
      return api.sendMessage("❌ সমস্যা হইছে বস", event.threadID);
    }
  }
};
