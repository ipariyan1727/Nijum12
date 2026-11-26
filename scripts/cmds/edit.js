const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

let cachedBase = null;
const baseApiUrl = async () => {
  if (cachedBase) return cachedBase;
  try {
    const base = await axios.get("https://raw.githubusercontent.com/aura-mahmud/HINATA/main/baseApiUrl.json", { timeout: 10000 });
    cachedBase = base.data.mahmud;
    return cachedBase;
  } catch { return null; }
};

module.exports = {
  config: {
    name: "edit",
    aliases: ["imgedit"],
    version: "1.9",
    author: "ARIYAN",
    countDown: 10,
    role: 0,
    description: "AI দিয়ে ছবি এডিট করো",
    category: "image",
    guide: "{pn} <প্রম্পট> - ছবিতে Reply দিয়ে লিখো"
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
    const prompt = args.join(" ").trim();
    const replied = event.messageReply?.attachments?.[0];
    const imgAttach = replied || event.attachments?.[0];
    if (!prompt || !imgAttach || imgAttach.type !== "photo") {
      return message.reply(getLang("noInput"));
    }
    const cacheDir = path.join(__dirname, "cache");
    const imgPath = path.join(cacheDir, `${Date.now()}_edit.jpg`);
    await fs.ensureDir(cacheDir);
    const waitMsg = await message.reply(getLang("wait"));

    try {
      const base = await baseApiUrl();
      if (!base) throw new Error("API সার্ভার পাওয়া যাচ্ছে না, ৫ মিনিট পর আবার চেষ্টা করো");

      let lastError = "";
      // ===== 503 আসলে ৩ বার চেষ্টা করবে =====
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          console.log(`[EDIT] Try ${attempt}/3 - Prompt: ${prompt}`);
          const res = await axios.post(`${base}/api/edit`, {
            prompt, imageUrl: imgAttach.url
          }, {
            responseType: "arraybuffer",
            timeout: 120000,
            headers: { "Content-Type": "application/json" },
            validateStatus: () => true
          });

          const ctype = (res.headers["content-type"] || "").toLowerCase();
          if (ctype.includes("application/json") || res.status !== 200) {
            let errText = `Status ${res.status}`;
            try {
              const txt = Buffer.from(res.data).toString("utf-8").slice(0, 500);
              const j = JSON.parse(txt);
              errText = j.message || j.error || txt;
            } catch { errText = Buffer.from(res.data).toString("utf-8").slice(0, 300) || errText; }
            // 503 হলে আবার চেষ্টা করবো
            if (res.status === 503 || res.status === 502 || res.status === 500) {
              lastError = errText;
              console.log(`[EDIT] Server ${res.status}, retrying...`);
              if (attempt < 3) {
                await new Promise(r => setTimeout(r, 5000 * attempt)); // 5s, 10s অপেক্ষা
                continue;
              }
              throw new Error("API সার্ভার এখন ব্যস্ত / ডাউন (503)। ১০-১৫ মিনিট পর আবার চেষ্টা করো বস 🛠️");
            }
            throw new Error(errText);
          }

          if (!res.data || res.data.length < 1000) throw new Error("API থেকে ছবি আসে নাই");
          await fs.writeFile(imgPath, Buffer.from(res.data));
          await message.reply({ body: getLang("success", prompt), attachment: fs.createReadStream(imgPath) });
          return; // সফল হইছে, আর চেষ্টা লাগবে না

        } catch (e) {
          lastError = e.message;
          if (e.message.includes("সার্ভার এখন ব্যস্ত")) throw e;
          if (attempt === 3) throw e;
          await new Promise(r => setTimeout(r, 3000));
        }
      }
      throw new Error(lastError || "অজানা এরর");
    } catch (err) {
      console.error("Edit Error:", err.message);
      return message.reply(getLang("error", err.message));
    } finally {
      try { if (waitMsg?.messageID) await api.unsendMessage(waitMsg.messageID); } catch {}
      setTimeout(() => { if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath); }, 10000);
    }
  }
};
