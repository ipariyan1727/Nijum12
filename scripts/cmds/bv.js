const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "bv",
    version: "4.0 - FIXED",
    author: "ARIYAN",
    countDown: 5,
    role: 0,
    category: "voice"
  },
  onStart: async function ({ api, event, args }) {
    const text = args.join(" ");
    if (!text) return api.sendMessage("বস এইভাবে দাও 🥺\n\nbv আমি তোমাকে ভালোবাসি জান", event.threadID);

    const filePath = path.join(__dirname, "cache", `bv_${Date.now()}.mp3`);
    await fs.ensureDir(path.join(__dirname, "cache"));

    // চেষ্টা ১: মানুষের মতো ভয়েস - StreamElements (ফ্রি, ইনস্টল লাগে না)
    try {
      const url1 = `https://api.streamelements.com/kappa/v2/speech?voice=Brian&text=${encodeURIComponent(text)}`;
      const res1 = await axios.get(url1, { responseType: "arraybuffer", timeout: 15000 });
      if (res1.data && res1.data.length > 1000) {
        await fs.writeFile(filePath, Buffer.from(res1.data));
        return api.sendMessage({ body: `🎙️ ${text} ❤️`, attachment: fs.createReadStream(filePath) }, event.threadID, () => fs.unlinkSync(filePath));
      }
    } catch(e) { console.log("1 fail", e.message); }

    // চেষ্টা ২: Google বাংলা ভয়েস - এইটা ১০০% দিবে
    try {
      const url2 = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=bn&client=tw-ob`;
      const res2 = await axios.get(url2, { responseType: "arraybuffer", headers: { "User-Agent": "Mozilla/5.0" } });
      await fs.writeFile(filePath, Buffer.from(res2.data));
      return api.sendMessage({ body: `🎙️ ${text} ❤️`, attachment: fs.createReadStream(filePath) }, event.threadID, () => fs.unlinkSync(filePath));
    } catch(e) {
      console.log(e);
      return api.sendMessage("❌ বস নেট সমস্যা, আবার দাও\n" + e.message, event.threadID);
    }
  }
};
