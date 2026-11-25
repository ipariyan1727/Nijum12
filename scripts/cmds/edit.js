const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

const baseApiUrl = async () => {
  const base = await axios.get("https://raw.githubusercontent.com/aura-mahmud/HINATA/main/baseApiUrl.json");
  return base.data.mahmud;
};

module.exports = {
  config: {
    name: "edit",
    aliases: ["imgedit"],
    version: "1.7",
    author: "ARIYAN",
    countDown: 10,
    role: 0,
    description: "AI দিয়ে ছবি এডিট করো",
    category: "image",
    guide: "{pn} <প্রম্পট> - ছবিতে Reply দিয়ে লিখো\nউদাহরণ: {pn} ফেক গার্লফ্রেন্ড এড করে দেও\nউদাহরণ: {pn} change hair color to red"
  },

  langs: {
    bn: {
      noInput: "❌ একটা ছবিতে Reply দিয়ে বলো কি এডিট করতে হবে! 🪄\n\nযেমন: edit ফেক গার্লফ্রেন্ড এড করে দেও\n\n» 👑 ARIYAN",
      wait: "🔄 | তোমার ছবি এডিট করা হচ্ছে, একটু অপেক্ষা করো...",
      success: "✅ | তোমার এডিট করা ছবি তৈরি: \"%1\"\n\n» 👑 ARIYAN",
      error: "❌ এডিট করতে সমস্যা হয়েছে: %1\n\n» 👑 ARIYAN"
    },
    en: {
      noInput: "❌ Please reply to a photo with your prompt to edit it! 🪄",
      wait: "🔄 | Editing your image, please wait...",
      success: "✅ Here's your Edited image\nPrompt: %1\n\n» 👑 ARIYAN",
      error: "❌ Failed to edit: %1\n\n» 👑 ARIYAN"
    }
  },

  onStart: async function ({ api, event, args, message, getLang }) {
    const prompt = args.join(" ");
    const repliedImage = event.messageReply?.attachments?.[0];

    if (!prompt || !repliedImage || repliedImage.type !== "photo") {
      return message.reply(getLang("noInput"));
    }

    const cacheDir = path.join(__dirname, "cache");
    const imgPath = path.join(cacheDir, `${Date.now()}_edit.jpg`);
    await fs.ensureDir(cacheDir);

    const waitMsg = await message.reply(getLang("wait"));

    try {
      const res = await axios.post(
        `${await baseApiUrl()}/api/edit`,
        { prompt, imageUrl: repliedImage.url },
        { responseType: "arraybuffer", timeout: 120000 }
      );

      // API থেকে ছবি আসছে কিনা চেক
      if (!res.data || res.data.length < 1000) {
        throw new Error("API থেকে ছবি আসে নাই, আবার চেষ্টা করো");
      }

      await fs.writeFile(imgPath, Buffer.from(res.data, "binary"));
      await message.reply({ body: getLang("success", prompt), attachment: fs.createReadStream(imgPath) });

    } catch (err) {
      console.error("Edit Command Error:", err.message);
      return message.reply(getLang("error", err.message));
    } finally {
      if (waitMsg?.messageID) api.unsendMessage(waitMsg.messageID);
      setTimeout(() => { if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath); }, 10000);
    }
  }
};
