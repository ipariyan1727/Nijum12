module.exports = {
  config: {
    name: "time",
    version: "14.4",
    author: "Ariyan",
    countDown: 5,
    role: 0,
    shortDescription: "Auto time + Namaz - Bangladesh Time",
    category: "fun",
    guide: { en: "{p}time | {p}time on | {p}time off | {p}time test" }
  },

  namazTimes: [
    { hour: 5, min: 5, name: "ফজর", msgs: ["ফজরের আজান হয়ে গেছে 🕌\nসবাই ঘুম থেকে উঠো, নামাজ পড়ে নাও"] },
    { hour: 12, min: 0, name: "যোহর", msgs: ["যোহরের আজান হয়ে গেছে 🕌\nকাজ ফেলে সবাই নামাজ পড়ে নাও"] },
    { hour: 15, min: 30, name: "আসর", msgs: ["আসরের আজান হয়ে গেছে 🕌\nবিকাল হয়ে গেছে, নামাজটা পড়ে নাও"] },
    { hour: 17, min: 15, name: "মাগরিব", msgs: ["মাগরিবের আজান হয়ে গেছে 🕌🌆\nসবাই নামাজ পড়ে নাও"] },
    { hour: 18, min: 45, name: "এশা", msgs: ["এশার আজান হয়ে গেছে 🕌🌙\nসারাদিনের শেষ নামাজটা পড়ে নাও"] }
  ],

  getBanglaTime: function () {
    // বাংলাদেশ টাইম - Asia/Dhaka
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
    let msg = "";
    if (h >= 5 && h < 7) msg = "ভোর হয়ে গেছে, সবাই ঘুম থেকে উঠো 🌅";
    else if (h >= 7 && h < 12) msg = "সকাল হয়ে গেছে, সবাই কলে আসো 💖\nনাস্তা করছো তো? 🍳";
    else if (h >= 12 && h < 15) msg = "দুপুর হয়ে গেছে, খাওয়া-দাওয়া করছো তো? 🍚";
    else if (h >= 15 && h < 18) msg = "বিকাল হয়ে গেছে, চলো ঘুরতে যাই 💖";
    else if (h >= 18 && h < 21) msg = "সন্ধ্যা হয়ে গেছে, আকাশটা কত সুন্দর 🌆";
    else if (h >= 21 && h < 24) msg = "রাত হয়ে গেছে, সবাই কলে আসো 🌙💖";
    else msg = "অনেক রাত হয়ে গেছে, সবাই ঘুমাও 😴🌙";
    const line = `🗓️ ${daysBn[day]}, ${date} ${monthsBn[month]} ${year}\n⏰ ${timeStr} (বাংলাদেশ টাইম)`;
    return { msg, line };
  },

  startAuto: function (api) {
    if (global.ariyanAutoStarted) return;
    global.ariyanAutoStarted = true;
    const self = this;
    let lastNamazSent = "";
    const sendToAll = async (text) => {
      try {
        const threads = await api.getThreadList(100, null, ["INBOX"]);
        for (const t of threads) {
          if (!t.isGroup) continue;
          try { await api.sendMessage(text, t.threadID); } catch {}
          await new Promise(r => setTimeout(r, 800));
        }
      } catch {}
    };
    const checkNamaz = async () => {
      try {
        const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka" }));
        const h = now.getHours(); const m = now.getMinutes();
        const today = `${now.getDate()}-${now.getMonth()}-${now.getFullYear()}`;
        for (const n of self.namazTimes) {
          if (h === n.hour && m >= n.min && m <= n.min + 2) {
            const key = `${today}-${n.name}`;
            if (lastNamazSent === key) continue;
            lastNamazSent = key;
            const msg = n.msgs[0];
            const { line } = self.getBanglaTime();
            await sendToAll(`🕌 ${n.name} নামাজের টাইম হয়ে গেছে 🕌\n\n${msg}\n\n${line}\n\n— 𝐀𝐫𝐢𝐲𝐚𝐧 💖`);
          }
        }
      } catch {}
    };
    const sendAuto = async () => {
      const { msg, line } = self.getBanglaTime();
      await sendToAll(`${msg}\n\n${line}\n\n— 𝐀𝐫𝐢𝐲𝐚𝐧 💖`);
    };
    if (global.ariyanTimeAuto) clearInterval(global.ariyanTimeAuto);
    if (global.ariyanNamazAuto) clearInterval(global.ariyanNamazAuto);
    global.ariyanNamazAuto = setInterval(checkNamaz, 30 * 1000);
    global.ariyanTimeAuto = setInterval(sendAuto, 60 * 60 * 1000);
    console.log("[ARIYAN] Auto ON v14.4 - Bangladesh");
  },

  onLoad: async function ({ api }) { this.startAuto(api); },

  onStart: async function ({ api, event, args }) {
    const { threadID } = event;
    this.startAuto(api);
    const cmd = (args[0] || "").toLowerCase().trim();
    if (cmd === "on") {
      global.ariyanAutoStarted = false;
      this.startAuto(api);
      return api.sendMessage("✅ অটো টাইম চালু হয়ে গেছে বস! এখন থেকে ১ ঘন্টা পর পর + নামাজের টাইমে (বাংলাদেশ টাইম) মেসেজ যাবে 🕌", threadID);
    }
    if (cmd === "off") {
      if (global.ariyanTimeAuto) clearInterval(global.ariyanTimeAuto);
      if (global.ariyanNamazAuto) clearInterval(global.ariyanNamazAuto);
      global.ariyanAutoStarted = false;
      return api.sendMessage("❌ অটো টাইম বন্ধ করে দিলাম", threadID);
    }
    if (cmd === "test") {
      const { msg, line } = this.getBanglaTime();
      return api.sendMessage(`🧪 টেস্ট - অটো কাজ করতেছে!\n\n${msg}\n\n${line}`, threadID);
    }
    const { msg, line } = this.getBanglaTime();
    return api.sendMessage(`${msg}\n\n${line}\n\n— 𝐀𝐫𝐢𝐲𝐚𝐧 💖`, threadID);
  }
};
