module.exports = {
  config: {
    name: "ip_ariyan",
    version: "1.0",
    author: "Ariyan",
    countDown: 3,
    role: 0,
    shortDescription: "Ariyan ke mention dile mojar reply",
    longDescription: "Aríyän Mṓllik / Maria Jose Gonzales ke mention dile funny reply dibe",
    category: "event",
    guide: {
      en: "Mention Ariyan"
    }
  },

  onStart: async function ({ api, event }) {
    const threadID = event.threadID;

    // তোমার ২টা আইডি
    const ARIYAN_UIDS = ["100002713940044", "61592582982862"];

    // মেনশন না থাকলে কিছু করবে না
    if (!event.mentions) return;

    let isMentioned = false;

    // GoatBot - mentions Object হয়
    if (typeof event.mentions === "object" && !Array.isArray(event.mentions)) {
      for (const uid of Object.keys(event.mentions)) {
        if (ARIYAN_UIDS.includes(uid)) {
          isMentioned = true;
          break;
        }
      }
    }

    // Mirai - mentions Array হয়
    if (Array.isArray(event.mentions)) {
      for (const m of event.mentions) {
        const mid = String(m.id || m.threadID || m);
        if (ARIYAN_UIDS.includes(mid)) {
          isMentioned = true;
          break;
        }
      }
    }

    if (!isMentioned) return;

    const funnyMsgs = [
      "ওইই আরিয়ান বস কে মেনশন দিও না 😤\nবস এখন বিজি আছে, মনে হয় কোনো বেডির চিপায় আটকা পড়ছে 🫣😂",
      "আরিয়ান বস কে মেনশন দিও না 🙏\nবস এখন বিজি, বেডির সাথে কথা বলতেছে 😏📱",
      "ওই, বস কে ডাকতেছো কেন? 😒\nবস এখন বিজি আছে, মনে হয় বেডির চিপায় পড়ে গেছে 😂🫣",
      "আরিয়ান বস কে মেনশন দিও না, বস এখন ফাঁসছে 😂\nকোনো বেডি মনে হয় বস কে ছাড়তেছে না 🫣💘",
      "বস এখন বিজি আছে, ডিস্টার্ব করো না 😤\nমনে হয় বেডির ইনবক্সে আটকা পড়ছে 📩😂",
      "আরিয়ান বস কে খুঁজতেছো? লাভ নাই 😂\nবস এখন বেডির চিপায়, বের হইতে পারতেছে না 🫣",
      "ওই পাগলা, বস কে মেনশন দিও না 😑\nবস এখন প্রেমে ব্যস্ত, বেডির সাথে কথা বলতেছে 💖📱",
      "আরিয়ান বস এখন বিজি, মনে হয় বেডি বস কে পটাই ফেলছে 😂💘\nএকটু পর ছাড়া পাইলে আসবে",
      "বস কে মেনশন দিলে বস রাগ করবে 😤\nবস এখন বেডির সাথে ভিডিও কলে আছে 📹🫣",
      "আরিয়ান বস কে ডাকো না, বস এখন আটকা 😂\nকোনো বেডি মনে হয় বলছে - কথা না বলে যাইবা কই? 😏",
      "বস এখন বিজি আছে, বেডির চিপা থেকে বের হইতে পারতেছে না 😂\nতোমরা একটু ওয়েট করো ⏳",
      "আরিয়ান বস কে মেনশন দিও না, বস এখন লাইন মারতেছে 😏\nবেডি টা মনে হয় পটে গেছে 🫣💖",
      "ওই, বস কে ডিস্টার্ব করো না 🙏\nবস এখন বেডির প্রেমে হাবুডুবু খাইতেছে 😍🌊",
      "আরিয়ান বস এখন নাই, বেডির চিপায় আটকা 😂\nবেডি বলছে - আরিয়ান তুমি আমার, যাইতে দিবো না 💘",
      "বস কে মেনশন দিও না, বস এখন বিজি 😤\nমনে হয় বেডি বস কে বিয়ের কথা বলতেছে 😂💍",
      "আরিয়ান বস এখন বিজি আছে, বেডির সাথে চ্যাটিং এ ব্যস্ত 📱😂\nমেসেজ সিন করতেছে না",
      "বস এখন বিজি, বেডি বস কে ছাড়তেছে না 😂💖\nবস বলতেছে - ভাই আমারে বাঁচা 🆘",
      "আরিয়ান বস কে ডাকতেছো? বস এখন নাই 😂\nবস এখন বেডির ইনবক্সে, বেডির রাগ ভাঙাইতেছে 🥺💖",
      "বস কে মেনশন দিও না, বস এখন প্রেম করতেছে 😍\nবেডির চিপায় পড়ে বসের মাথা ঘুরতেছে 😵‍💫😂",
      "আরিয়ান বস এখন বিজি, মনে হয় বেডি বস কে বলছে - তুমি শুধু আমার 😏💘\nবস এখন লজ্জায় লাল 🙈"
    ];

    const msg = funnyMsgs[Math.floor(Math.random() * funnyMsgs.length)];
    return api.sendMessage(msg, threadID);
  }
};
