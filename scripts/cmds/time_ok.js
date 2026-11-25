if (!process.stderr.clearLine) process.stderr.clearLine = () => {};
if (!process.stderr.cursorTo) process.stderr.cursorTo = () => {};
if (!process.stdout.clearLine) process.stdout.clearLine = () => {};
if (!process.stdout.cursorTo) process.stdout.cursorTo = () => {};

const moment = require("moment-timezone");
const fs = require("fs-extra");
const path = require("path");
const AUTHOR = "ARIYAN 👑";

module.exports = {
  config: {
    name: "time_ok",
    aliases: ["time", "ghonta", "timeon"],
    version: "4.0",
    role: 0,
    author: AUTHOR,
    description: "প্রতি ঘন্টায় কিউট টাইম মেসেজ - নতুন স্টাইল",
    category: "Utility",
    countDown: 3,
    guide: "{pn} on - চালু\n{pn} off - বন্ধ\n{pn} status - স্ট্যাটাস\n{pn} time - লিস্ট"
  },

  getTimes() {
    return {
      "06:00 AM": "🌅 সকাল ৬টা বাজে\n┗ ঘুম থেকে ওঠো, নতুন দিন শুরু করো ✨\n┗ আজকের দিনটা তোমার হোক 💖",
      "07:00 AM": "🌅 সকাল ৭টা বাজে\n┗ মিষ্টি রোদ উঠছে ☀️\n┗ নাস্তা করে নাও, মন ভালো রাখো 🍞",
      "08:00 AM": "☀️ সকাল ৮টা বাজে\n┗ দিন শুরু হয়ে গেছে\n┗ কাজে লেগে যাও, অলসতা বাদ দাও 💪",
      "09:00 AM": "☀️ সকাল ৯টা বাজে\n┗ সকালের কাজগুলো গুছিয়ে নাও\n┗ হাসিমুখে দিনটা কাটাও 😊",
      "10:00 AM": "☀️ সকাল ১০টা বাজে\n┗ রোদ বাড়ছে, পানি খাও 💧\n┗ নিজের যত্ন নাও 🌸",
      "11:00 AM": "☀️ সকাল ১১টা বাজে\n┗ দুপুর হতে চললো\n┗ একটু রেস্ট নাও, মনটা ফ্রেশ করো 😌",
      "12:00 PM": "☀️ দুপুর ১২টা বাজে\n┗ দুপুর হয়ে গেছে\n┗ নামাজ / খাওয়া শেষ করে নাও 🕌🍽️",
      "01:00 PM": "☀️ দুপুর ১টা বাজে\n┗ দুপুরের রোদে একটু রেস্ট নাও\n┗ বেশি করে পানি খাও 💧",
      "02:00 PM": "☀️ দুপুর ২টা বাজে\n┗ দুপুর গড়িয়ে যাচ্ছে\n┗ বাকি কাজগুলো শেষ করে নাও ✨",
      "03:00 PM": "🌤️ বিকাল ৩টা বাজে\n┗ বিকাল হয়ে গেছে\n┗ একটু হাঁটাহাঁটি করো, মন ভালো হবে 🚶",
      "04:00 PM": "🌤️ বিকাল ৪টা বাজে\n┗ বিকালের বাতাসটা অনেক সুন্দর 🍃\n┗ মনটা ফ্রেশ করে নাও 💖",
      "05:00 PM": "🌇 বিকাল ৫টা বাজে\n┗ সন্ধ্যা হতে চললো\n┗ দিনটা কেমন গেলো বলো তো? 😊",
      "06:00 PM": "🌆 সন্ধ্যা ৬টা বাজে\n┗ সন্ধ্যা নেমে আসছে\n┗ সবাই ঘরে ফিরো, নিরাপদে থাকো 🏠",
      "07:00 PM": "🌙 সন্ধ্যা ৭টা বাজে\n┗ সন্ধ্যার চা খাইছো? ☕\n┗ মনটা একটু ভালো করো 💖",
      "08:00 PM": "🌙 রাত ৮টা বাজে\n┗ রাত হয়ে গেছে\n┗ খাওয়া-দাওয়া করে নাও 🍽️",
      "09:00 PM": "🌙 রাত ৯টা বাজে\n┗ রাত বাড়ছে\n┗ পরিবারের সাথে সময় কাটাও ❤️",
      "10:00 PM": "🌙 রাত ১০টা বাজে\n┗ অনেক রাত হয়ে গেছে\n┗ মোবাইল রেখে ঘুমের প্রস্তুতি নাও 😴",
      "11:00 PM": "🌙 রাত ১১টা বাজে\n┗ ঘুমানোর সময় হয়ে গেছে\n┗ কাল আবার নতুন দিন আসবে ✨",
      "12:00 AM": "🌙 রাত ১২টা বাজে\n┗ মধ্যরাত হয়ে গেছে\n┗ সবাই ঘুমিয়ে যাও, শুভ রাত্রি 🌙💤",
      "01:00 AM": "🌙 রাত ১টা বাজে\n┗ এতো রাতে জেগে আছো কেন?\n┗ ঘুমিয়ে যাও, শরীরের যত্ন নাও 😴",
      "02:00 AM": "🌙 রাত ২টা বাজে\n┗ গভীর রাত, চোখটা বন্ধ করো\n┗ সুন্দর স্বপ্ন দেখো 💭✨",
      "03:00 AM": "🌙 রাত ৩টা বাজে\n┗ এখনো জেগে আছো?\n┗ আল্লাহর কাছে দোয়া করো 🤲💖",
      "04:00 AM": "🌙 ভোর ৪টা বাজে\n┗ ভোর হতে চললো\n┗ ফজরের প্রস্তুতি নাও 🕌",
      "05:00 AM": "🌅 ভোর ৫টা বাজে\n┗ ভোর হয়ে গেছে\n┗ নতুন সকালের শুভেচ্ছা ✨🌸"
    };
  },

  cuteBox(t) {
    return `╔════════════════════╗\n⏰ 𝐂𝐔𝐓𝐄 𝐓𝐈𝐌𝐄 ⏰\n╚════════════════════╝\n${t}\n┌────────────────────┐\n│ ❥ ${AUTHOR}\n└────────────────────┘`;
  },

  getSettingsPath() { return path.join(__dirname, "cache", "time_settings.json"); },
  getSentPath() { return path.join(__dirname, "cache", "time_sent.json"); },

  async getSettings() {
    const file = this.getSettingsPath();
    await fs.ensureDir(path.join(__dirname, "cache"));
    if (!await fs.pathExists(file)) await fs.writeJson(file, { offThreads: [] });
    return await fs.readJson(file);
  },

  async getSent() {
    const file = this.getSentPath();
    await fs.ensureDir(path.join(__dirname, "cache"));
    if (!await fs.pathExists(file)) await fs.writeJson(file, {});
    return await fs.readJson(file);
  },

  // বট চালু হলেই অটো টাইমার চালু হবে - এইটা না থাকলে কাজ করে না
  onLoad: async function ({ api }) {
    if (global.timeOkInterval) return;
    console.log("[TIME_OK] Auto Time চালু হইছে ✅ | ARIYAN");
    let lastMinute = "";
    global.timeOkInterval = setInterval(async () => {
      try {
        const now = moment.tz("Asia/Dhaka");
        const key = now.format("hh:00 A");
        const minuteKey = now.format("YYYY-MM-DD hh:00 A");
        if (minuteKey === lastMinute) return;
        lastMinute = minuteKey;

        const times = this.getTimes();
        const text = times[key];
        if (!text) return;

        const settings = await this.getSettings();
        const sent = await this.getSent();
        if (sent[minuteKey]) return;
        sent[minuteKey] = true;
        await fs.writeJson(this.getSentPath(), sent);

        const threads = await api.getThreadList(100, null, ["INBOX"]);
        for (const t of threads) {
          if (!t.isGroup) continue;
          if (settings.offThreads.includes(String(t.threadID))) continue;
          try {
            await api.sendMessage(this.cuteBox(text), t.threadID);
            await new Promise(r => setTimeout(r, 2000));
          } catch {}
        }
      } catch (e) { console.log("TIME_OK ERROR:", e.message); }
    }, 30000);
  },

  onStart: async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const cmd = (args[0] || "").toLowerCase();
    const settings = await this.getSettings();

    if (cmd === "on") {
      settings.offThreads = settings.offThreads.filter(id => String(id) !== String(threadID));
      await fs.writeJson(this.getSettingsPath(), settings);
      return api.sendMessage(this.cuteBox("✅ ⏰ Auto Time চালু হয়ে গেছে!\n\n┗ প্রতি ঘন্টায় টাইম মেসেজ যাবে\n┗ বন্ধ করতে : time off"), threadID, messageID);
    }
    if (cmd === "off") {
      if (!settings.offThreads.includes(String(threadID))) settings.offThreads.push(String(threadID));
      await fs.writeJson(this.getSettingsPath(), settings);
      return api.sendMessage(this.cuteBox("❌ ⏰ Auto Time বন্ধ হয়ে গেছে।\n\n┗ চালু করতে : time on"), threadID, messageID);
    }
    if (cmd === "status") {
      const isOff = settings.offThreads.includes(String(threadID));
      return api.sendMessage(this.cuteBox(isOff ? "❌ এই গ্রুপে Time OFF আছে" : "✅ এই গ্রুপে Time ON আছে"), threadID, messageID);
    }
    if (cmd === "time" || cmd === "list") {
      let msg = "⏰ টাইম লিস্ট\n━━━━━━━━━━━━━━\n";
      msg += "06:00 AM 🌅 সকাল\n07:00 AM 🌅 সকাল\n08:00 AM ☀️ সকাল\n09:00 AM ☀️ সকাল\n10:00 AM ☀️ সকাল\n11:00 AM ☀️ সকাল\n12:00 PM ☀️ দুপুর\n01:00 PM ☀️ দুপুর\n02:00 PM ☀️ দুপুর\n03:00 PM 🌤️ বিকাল\n04:00 PM 🌤️ বিকাল\n05:00 PM 🌇 বিকাল\n06:00 PM 🌆 সন্ধ্যা\n07:00 PM 🌙 সন্ধ্যা\n08:00 PM 🌙 রাত\n09:00 PM 🌙 রাত\n10:00 PM 🌙 রাত\n11:00 PM 🌙 রাত\n12:00 AM 🌙 রাত\n01:00 AM 🌙 রাত\n02:00 AM 🌙 রাত\n03:00 AM 🌙 রাত\n04:00 AM 🌙 ভোর\n05:00 AM 🌅 ভোর";
      return api.sendMessage(this.cuteBox(msg), threadID, messageID);
    }
    return api.sendMessage(this.cuteBox("⏰ Time Command\n\n┗ time on - চালু\n┗ time off - বন্ধ\n┗ time status - স্ট্যাটাস\n┗ time time - লিস্ট"), threadID, messageID);
  }
};
