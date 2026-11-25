// time.js - v15.0 FINAL - Bangladesh Time + Auto
module.exports = {
  config: {
    name: "time",
    version: "15.0",
    author: "Ariyan",
    countDown: 5,
    role: 0,
    shortDescription: "Bangladesh Time + Auto",
    category: "fun",
    guide: { en: "{p}time" }
  },

  getTimeText: function () {
    try {
      const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka" }));
      let h = now.getHours();
      const m = now.getMinutes();
      const s = now.getSeconds();
      const date = now.getDate();
      const month = now.getMonth();
      const year = now.getFullYear();
      const day = now.getDay();
      const ampm = h >= 12 ? 'PM' : 'AM';
      const h12 = h % 12 || 12;
      const timeStr = `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} ${ampm}`;
      const daysBn = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
      const monthsBn = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
      let msg = "সবাই কেমন আছো? 💖";
      if (h >= 5 && h < 7) msg = "ভোর হয়ে গেছে, সবাই ঘুম থেকে উঠো 🌅";
      else if (h >= 7 && h < 12) msg = "সকাল হয়ে গেছে, সবাই কলে আসো 💖\nনাস্তা করছো তো? 🍳";
      else if (h >= 12 && h < 15) msg = "দুপুর হয়ে গেছে, খাওয়া-দাওয়া করছো তো? 🍚";
      else if (h >= 15 && h < 18) msg = "বিকাল হয়ে গেছে, চলো ঘুরতে যাই 💖";
      else if (h >= 18 && h < 21) msg = "সন্ধ্যা হয়ে গেছে, আকাশটা কত সুন্দর 🌆";
      else if (h >= 21 && h < 24) msg = "রাত হয়ে গেছে, সবাই কলে আসো 🌙💖";
      else msg = "অনেক রাত হয়ে গেছে, সবাই ঘুমাও 😴🌙";
      return `${msg}\n\n🗓️ ${daysBn[day]}, ${date} ${monthsBn[month]} ${year}\n⏰ ${timeStr} (বাংলাদেশ টাইম)\n\n— 𝐀𝐫𝐢𝐲𝐚𝐧 💖`;
    } catch (e) {
      return "টাইম আনতে সমস্যা হইছে: " + e.message;
    }
  },

  startAuto: function (api) {
    try {
      if (global.ariyanAutoStarted) return;
      global.ariyanAutoStarted = true;
      const self = this;
      const sendAuto = async () => {
        try {
          const text = self.getTimeText();
          const threads = await api.getThreadList(100, null, ["INBOX"]);
          for (const t of threads) {
            if (!t.isGroup) continue;
            try { await api.sendMessage(text, t.threadID); } catch {}
            await new Promise(r => setTimeout(r, 800));
          }
        } catch (e) { console.log("[TIME AUTO ERROR]", e.message); }
      };
      if (global.ariyanTimeAuto) clearInterval(global.ariyanTimeAuto);
      global.ariyanTimeAuto = setInterval(sendAuto, 60 * 60 * 1000);
      console.log("[ARIYAN] Time Auto ON - v15.0");
    } catch (e) { console.log("[TIME START ERROR]", e.message); }
  },

  onLoad: async function ({ api }) {
    try { this.startAuto(api); } catch {}
  },

  onStart: async function ({ api, event, args }) {
    const threadID = event.threadID;
    try { this.startAuto(api); } catch {}
    const cmd = ((args && args[0]) || "").toString().toLowerCase().trim();
    if (cmd === "on") {
      global.ariyanAutoStarted = false;
      this.startAuto(api);
      return api.sendMessage("✅ অটো টাইম চালু হয়ে গেছে বস! এখন থেকে ১ ঘন্টা পর পর মেসেজ যাবে 🕌", threadID);
    }
    if (cmd === "off") {
      if (global.ariyanTimeAuto) clearInterval(global.ariyanTimeAuto);
      global.ariyanAutoStarted = false;
      return api.sendMessage("❌ অটো টাইম বন্ধ করে দিলাম", threadID);
    }
    return api.sendMessage(this.getTimeText(), threadID);
  },

  onChat: async function ({ api, event }) {
    try {
      const body = (event.body || "").trim();
      if (!body) return;
      const lower = body.toLowerCase();
      if (lower === "time" || lower === "time on" || lower === "time off" || lower === "time test" || lower === "time on " || lower.startsWith("time ")) {
        // প্রিফিক্স দিয়ে লিখলেও onChat ধরবে না, onStart ধরবে - ডাবল যাতে না যায়
        if (body.startsWith("/") || body.startsWith(".") || body.startsWith("!") || body.startsWith("#")) return;
        const parts = lower.split(" ");
        const args = parts.slice(1);
        return this.onStart({ api, event, args });
      }
    } catch {}
  }
};
