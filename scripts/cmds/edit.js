const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "edit",
    aliases: ["imgedit"],
    version: "3.0",
    author: "ARIYAN",
    countDown: 5,
    role: 0,
    description: "AI দিয়ে ছবি এডিট - ৩টা সার্ভার",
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

    const waitMsg = await message.reply("🔄 | এডিট করতেছি,একটু অপেক্ষা করো...");

    let success = false;

    // ===== ১ নম্বর সার্ভার - HINATA =====
    try {
      const baseRes = await axios.get("https://raw.githubusercontent.com/aura-mahmud/HINATA/main/baseApiUrl.json", { timeout: 10000 });
      const base = baseRes.data.mahmud;
      const res = await axios.post(`${base}/api/edit`, { prompt, imageUrl: img.url }, { responseType: "arraybuffer", timeout: 90000, validateStatus: () => true });
      const ctype = (res.headers["content-type"] || "").toLowerCase();
      if (res.status === 200 && !ctype.includes("json") && res.data.length > 1000) {
        await fs.writeFile(imgPath, Buffer.from(res.data));
        success = true;
      }
    } catch (e) { console.log("[EDIT] HINATA down:", e.message); }

    // ===== ২ নম্বর সার্ভার - BACKUP =====
    if (!success) {
      try {
        const res2 = await axios.get(`https://api.siputzx.my.id/api/ai/gemini-image?prompt=${encodeURIComponent(prompt)}&url=${encodeURIComponent(img.url)}`, { responseType: "arraybuffer", timeout: 90000, validateStatus: () => true });
        const ctype2 = (res2.headers["content-type"] || "").toLowerCase();
        if (res2.status === 200 && !ctype2.includes("json") && res2.data.length > 1000) {
          await fs.writeFile(imgPath, Buffer.from(res2.data));
          success = true;
        }
      } catch (e) { console.log("[EDIT] Backup down:", e.message); }
    }

    // ===== ৩ নম্বর সার্ভার - NEW =====
    if (!success) {
      try {
        const res3 = await axios.get(`https://api.nyxs.pw/api/ai/gemini-image?prompt=${encodeURIComponent(prompt)}&url=${encodeURIComponent(img.url)}`, { responseType: "arraybuffer", timeout: 90000, validateStatus: () => true });
        const ctype3 = (res3.headers["content-type"] || "").toLowerCase();
        if (res3.status === 200 && !ctype3.includes("json") && res3.data.length > 1000) {
          await fs.writeFile(imgPath, Buffer.from(res3.data));
          success = true;
        }
      } catch (e) { console.log("[EDIT] Server 3 down:", e.message); }
    }

    try {
      if (!success) throw new Error("৩টা সার্ভারই এখন ডাউন বস 😤 ১০ মিনিট পর আবার চেষ্টা করো");
      await message.reply({ body: `✅ | তোমার এডিট করা ছবি তৈরি: "${prompt}"\n\n» 👑 ARIYAN`, attachment: fs.createReadStream(imgPath) });
    } catch (e) {
      return message.reply(`❌ ${e.message}\n\n» 👑 ARIYAN`);
    } finally {
      try { if (waitMsg?.messageID) await api.unsendMessage(waitMsg.messageID); } catch {}
      setTimeout(() => { if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath); }, 10000);
    }
  }
};
