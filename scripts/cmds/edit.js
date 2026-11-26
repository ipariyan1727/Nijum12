const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "edit",
    aliases: ["imgedit"],
    version: "2.1",
    author: "ARIYAN",
    countDown: 15,
    role: 0,
    description: "AI দিয়ে ছবি এডিট - ডাবল API",
    category: "image",
    guide: "{pn} <প্রম্পট> - ছবিতে Reply দিয়ে লিখো"
  },
  onStart: async function ({ api, event, args, message }) {
    const prompt = args.join(" ").trim();
    const replied = event.messageReply?.attachments?.[0];
    const img = replied || event.attachments?.[0];
    if (!prompt || !img || img.type !== "photo") {
      return message.reply("❌ একটা ছবিতে Reply দিয়ে বলো কি এডিট করতে হবে!\nযেমন: edit ফেক গার্লফ্রেন্ড এড করে দেও\n\n» 👑 ARIYAN");
    }
    const cacheDir = path.join(__dirname, "cache");
    const imgPath = path.join(cacheDir, `${Date.now()}_edit.jpg`);
    await fs.ensureDir(cacheDir);
    const waitMsg = await message.reply("🔄 | এডিট করতেছি, ২টা সার্ভার চেষ্টা করতেছি, একটু অপেক্ষা করো...");

    try {
      // ===== ১ নম্বর সার্ভার - HINATA =====
      let success = false;
      try {
        const baseRes = await axios.get("https://raw.githubusercontent.com/aura-mahmud/HINATA/main/baseApiUrl.json", { timeout: 10000 });
        const base = baseRes.data.mahmud;
        console.log("[EDIT] Trying HINATA:", base);
        const res = await axios.post(`${base}/api/edit`, { prompt, imageUrl: img.url }, { responseType: "arraybuffer", timeout: 90000, validateStatus: () => true });
        const ctype = (res.headers["content-type"] || "").toLowerCase();
        if (res.status === 200 && !ctype.includes("json") && res.data.length > 1000) {
          await fs.writeFile(imgPath, Buffer.from(res.data));
          success = true;
        } else {
          console.log("[EDIT] HINATA fail:", res.status);
        }
      } catch (e) { console.log("[EDIT] HINATA down:", e.message); }

      // ===== ২ নম্বর সার্ভার - ব্যাকআপ, ১ নম্বর ফেইল করলে =====
      if (!success) {
        try {
          console.log("[EDIT] Trying Backup API...");
          // Gemini Image Edit via public API - কোনো Key লাগবে না
          const res2 = await axios.get(`https://api.siputzx.my.id/api/ai/gemini-image?prompt=${encodeURIComponent(prompt)}&url=${encodeURIComponent(img.url)}`, { responseType: "arraybuffer", timeout: 90000, validateStatus: () => true });
          const ctype2 = (res2.headers["content-type"] || "").toLowerCase();
          if (res2.status === 200 && !ctype2.includes("json") && res2.data.length > 1000) {
            await fs.writeFile(imgPath, Buffer.from(res2.data));
            success = true;
          } else {
            const txt = Buffer.from(res2.data).toString("utf-8").slice(0, 300);
            console.log("[EDIT] Backup fail:", txt);
          }
        } catch (e) { console.log("[EDIT] Backup down:", e.message); }
      }

      if (!success) {
        throw new Error("দুইটা সার্ভারই এখন ডাউন বস 😤 ১০ মিনিট পর আবার চেষ্টা করো, আমি ঠিক করে দিছি, সার্ভার উঠলেই হবে");
      }

      await message.reply({ body: `✅ | তোমার এডিট করা ছবি তৈরি: "${prompt}"\n\n» 👑 ARIYAN`, attachment: fs.createReadStream(imgPath) });

    } catch (e) {
      console.log("Edit Error:", e.message);
      return message.reply(`❌ ${e.message}\n\n» 👑 ARIYAN`);
    } finally {
      try { if (waitMsg?.messageID) await api.unsendMessage(waitMsg.messageID); } catch {}
      setTimeout(() => { if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath); }, 10000);
    }
  }
};
