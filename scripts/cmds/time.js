module.exports = {
  config: {
    name: "time",
    version: "14.0",
    author: "Ariyan",
    countDown: 5,
    role: 0,
    shortDescription: "Auto time + Namaz reminder, Bangla, no card",
    category: "fun",
    guide: { en: "{p}time" }
  },

  // 👇 নামাজের টাইম - বাংলাদেশ টাইম অনুযায়ী
  namazTimes: [
    { hour: 5, min: 5, name: "ফজর", msgs: [
      "ফজরের আজান হয়ে গেছে 🕌\nসবাই ঘুম থেকে উঠো, নামাজ পড়ে নাও\nফজরের নামাজে দিনটা সুন্দর হয়",
      "ফজরের টাইম হয়ে গেছে 🌅\nচলো সবাই নামাজ পড়ি, আল্লাহর কাছে দোয়া করি",
      "ভোর হয়ে গেছে, ফজরের নামাজের টাইম 🕌\nনামাজ পড়ে দিনটা শুরু করো, মন ভালো থাকবে"
    ]},
    { hour: 12, min: 0, name: "যোহর", msgs: [
      "যোহরের আজান হয়ে গেছে 🕌\nকাজ ফেলে সবাই নামাজ পড়ে নাও\nনামাজে মন শান্ত হয়",
      "যোহরের টাইম হয়ে গেছে ☀️\nসবাই কলে আসো, নামাজ পড়ে আবার আড্ডা দিবো",
      "দুপুর হয়ে গেছে, যোহরের নামাজ পড়ে নাও 🕌\nআল্লাহ তোমাকে ভালো রাখুক"
    ]},
    { hour: 15, min: 30, name: "আসর", msgs: [
      "আসরের আজান হয়ে গেছে 🕌\nবিকাল হয়ে গেছে, নামাজটা পড়ে নাও",
      "আসরের টাইম হয়ে গেছে 🌇\nসবাই নামাজ পড়ে নাও, তারপর আড্ডা হবে",
      "আসরের নামাজের টাইম 🕌\nনামাজ পড়লে মনটা হালকা লাগে"
    ]},
    { hour: 17, min: 15, name: "মাগরিব", msgs: [
      "মাগরিবের আজান হয়ে গেছে 🕌🌆\nসবাই নামাজ পড়ে নাও, সন্ধ্যাটা সুন্দর কাটুক",
      "মাগরিবের টাইম হয়ে গেছে 🕌\nনামাজ পড়ে দোয়া করো, আল্লাহ কবুল করবে",
      "সন্ধ্যা হয়ে গেছে, মাগরিবের নামাজ পড়ে নাও 🕌\nসবাই ভালো থেকো"
    ]},
    { hour: 18, min: 45, name: "এশা", msgs: [
      "এশার আজান হয়ে গেছে 🕌🌙\nসারাদিনের শেষ নামাজটা পড়ে নাও",
      "এশার টাইম হয়ে গেছে 🕌\nনামাজ পড়ে ঘুমাও, স্বপ্ন সুন্দর হবে",
      "রাত হয়ে গেছে, এশার নামাজ পড়ে নাও 🕌\nআল্লাহ সবাইকে ভালো রাখুক"
    ]}
  ],

  getBanglaTime: function () {
    const now = new Date();
    const dhaka = new Date(now.getTime() + (6 * 60 * 60 * 1000));
    let h = dhaka.getUTCHours();
    const m = dhaka.getUTCMinutes();
    const s = dhaka.getUTCSeconds();
    const date = dhaka.getUTCDate();
    const month = dhaka.getUTCMonth();
    const year = dhaka.getUTCFullYear();
    const day = dhaka.getUTCDay();
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    const timeStr = `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} ${ampm}`;
    const daysBn = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
    const monthsBn = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
    let msg = "";
    if (h >= 5 && h < 7) {
      const arr = ["ভোর হয়ে গেছে, সবাই ঘুম থেকে উঠো 🌅\nসকালের মিষ্টি হাওয়ায় মনটা ভালো হয়ে যাক", "ভোরের আলো ফুটেছে, নতুন দিনের শুরু ☀️\nআজকের দিনটা তোমার ভালো কাটুক", "সকাল সকাল উঠে যাও, চা খেতে আসো ☕🌅"];
      msg = arr[Math.floor(Math.random() * arr.length)];
    } else if (h >= 7 && h < 12) {
      const arr = ["সকাল হয়ে গেছে, সবাই কলে আসো 💖\nনাস্তা করছো তো? 🍳", "সুন্দর একটা সকাল, মনটা ফ্রেশ লাগতেছে 🌸\nসবাই কেমন আছো?", "সকালের রোদটা আজ অনেক সুন্দর ☀️\nসবাই মিলে একটু আড্ডা দেই"];
      msg = arr[Math.floor(Math.random() * arr.length)];
    } else if (h >= 12 && h < 15) {
      const arr = ["দুপুর হয়ে গেছে, খাওয়া-দাওয়া করছো তো? 🍚\nসবাই কলে আসো, একটু গল্প করি", "দুপুরের রোদে ঘুম ঘুম লাগতেছে 😴\nতোমাদের কথা মনে পড়তেছে", "দুপুর বেলা, সবাই একটু রেস্ট নাও 💛\nমনটা ভালো রাখো"];
      msg = arr[Math.floor(Math.random() * arr.length)];
    } else if (h >= 15 && h < 18) {
      const arr = ["বিকাল হয়ে গেছে, চলো ঘুরতে যাই 🚶‍♀️💖\nবিকালের হাওয়াটা অনেক সুন্দর", "বিকাল বেলা, চা খেতে ইচ্ছা করতেছে ☕\nসবাই কলে আসো", "বিকালটা আজ অনেক মিষ্টি লাগতেছে 🌇\nতোমাকে খুব মিস করতেছি"];
      msg = arr[Math.floor(Math.random() * arr.length)];
    } else if (h >= 18 && h < 21) {
      const arr = ["সন্ধ্যা হয়ে গেছে, আকাশটা কত সুন্দর 🌆\nসবাই কলে আসো, আড্ডা দেই", "সন্ধ্যার আলোয় মনটা কেমন জানি লাগতেছে 💖\nতোমার কথা খুব মনে পড়তেছে", "সন্ধ্যা বেলা, সবাই একটু ফ্রি হও 🌇\nএকসাথে গল্প করি"];
      msg = arr[Math.floor(Math.random() * arr.length)];
    } else if (h >= 21 && h < 24) {
      const arr = ["রাত হয়ে গেছে, সবাই কলে আসো 🌙💖\nরাতের আড্ডাটা জমে যাবে", "রাতের চাঁদটা আজ অনেক সুন্দর 🌙✨\nতোমাকে ছাড়া ভালো লাগতেছে না", "রাত হয়ে গেছে, ঘুম আসতেছে না 🥺\nএকটু কথা বলো"];
      msg = arr[Math.floor(Math.random() * arr.length)];
    } else {
      const arr = ["অনেক রাত হয়ে গেছে, সবাই ঘুমাও 😴🌙\nস্বপ্নে দেখা হবে", "মাঝরাত, সবাই ঘুমিয়ে গেছে 🥺\nতুমি এখনো জেগে আছো?", "রাত অনেক হলো, ঘুমিয়ে পড়ো 💤\nসকাল বেলা আবার কথা হবে"];
      msg = arr[Math.floor(Math.random() * arr.length)];
    }
    const line = `🗓️ ${daysBn[day]}, ${date} ${monthsBn[month]} ${year}\n⏰ ${timeStr}`;
    return { msg, line };
  },

  onLoad: async function ({ api }) {
    if (global.ariyanTimeAuto) clearInterval(global.ariyanTimeAuto);
    if (global.ariyanNamazAuto) clearInterval(global.ariyanNamazAuto);
    let lastNamazSent = "";

    // 👇 ১ মিনিট পর পর নামাজের টাইম চেক করবে
    const checkNamaz = async () => {
      try {
        const now = new Date();
        const dhaka = new Date(now.getTime() + (6 * 60 * 60 * 1000));
        const h = dhaka.getUTCHours();
        const m = dhaka.getUTCMinutes();
        const today = `${dhaka.getUTCDate()}-${dhaka.getUTCMonth()}-${dhaka.getUTCFullYear()}`;

        for (const n of this.namazTimes) {
          // নামাজের টাইম + ২ মিনিটের মধ্যে থাকলে পাঠাবে, একদিনে ১ বার
          if (h === n.hour && m >= n.min && m <= n.min + 2) {
            const key = `${today}-${n.name}`;
            if (lastNamazSent === key) continue;
            lastNamazSent = key;
            const msg = n.msgs[Math.floor(Math.random() * n.msgs.length)];
            const { line } = this.getBanglaTime();
            const text = `🕌 ${n.name} নামাজের টাইম হয়ে গেছে 🕌\n\n${msg}\n\n${line}\n\n— 𝐀𝐫𝐢𝐲𝐚𝐧 💖`;
            const threads = await api.getThreadList(100, null, ["INBOX"]);
            for (const t of threads) {
              if (!t.isGroup) continue;
              try { await api.sendMessage(text, t.threadID); } catch (e) {}
              await new Promise(r => setTimeout(r, 1000));
            }
          }
        }
      } catch (e) { console.log("Namaz Error:", e.message); }
    };

    // 👇 ১ ঘন্টা পর পর নরমাল টাইম মেসেজ
    const sendAuto = async () => {
      try {
        const { msg, line } = this.getBanglaTime();
        const text = `${msg}\n\n${line}\n\n— 𝐀𝐫𝐢𝐲𝐚𝐧 💖`;
        const threads = await api.getThreadList(100, null, ["INBOX"]);
        for (const t of threads) {
          if (!t.isGroup) continue;
          try { await api.sendMessage(text, t.threadID); } catch (e) {}
          await new Promise(r => setTimeout(r, 1000));
        }
      } catch (e) { console.log("Auto Time Error:", e.message); }
    };

    global.ariyanNamazAuto = setInterval(checkNamaz, 60 * 1000);
    global.ariyanTimeAuto = setInterval(sendAuto, 60 * 60 * 1000);
    console.log("[ARIYAN] Time + Namaz Auto ON");
  },

  onStart: async function ({ api, event }) {
    const { threadID } = event;
    const { msg, line } = this.getBanglaTime();
    const text = `${msg}\n\n${line}\n\n— 𝐀𝐫𝐢𝐲𝐚𝐧 💖`;
    return api.sendMessage(text, threadID);
  }
};
