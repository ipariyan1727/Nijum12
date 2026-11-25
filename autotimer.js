module.exports = {
  config: {
    name: "autotimer",
    version: "3.0.0",
    author: "ARIYAN",
    category: "events"
  },

  onStart: async ({ api }) => {
    let lastSentHour = -1;

    const captions = {
      // ভোর ৫-৭
      morning1: [
        "🌅 ভোরের আলোয় নতুন স্বপ্ন জেগে উঠুক 💖",
        "🌸 সকালের শিশিরের মতো সতেজ থাকুক তোমার মন 🍃",
        "☀️ নতুন সকাল, নতুন আশা, নতুন করে শুরু হোক ✨",
        "🌅 ঘুম ভাঙা সকালটা তোমার হোক সবচেয়ে সুন্দর 💛"
      ],
      // সকাল ৭-১২
      morning2: [
        "☀️ শুভ সকাল, হাসিটা আজ সারাদিন ধরে রাখো 😊",
        "🌼 সকালের রোদ্দুরের মতো ঝলমলে হোক তোমার দিন 🌞",
        "🦋 মন ভালো রাখো, দিনটাও ভালো যাবে 💖",
        "🌸 চায়ের কাপে চুমুক দিয়ে দিনটা শুরু করো ☕✨"
      ],
      // দুপুর ১২-৩
      noon: [
        "🌞 দুপুরের রোদে মনটা একটু ঠান্ডা রাখো 🧊💙",
        "🍽️ দুপুর হয়ে গেছে, খেয়ে নিও কিন্তু ভুলো না 😋",
        "🌤️ দুপুরের অলসতায় একটু ভালোবাসা মিশিয়ে নাও 💞",
        "☀️ রোদ যতই হোক, মনটা রাখো ফুরফুরে 🦋"
      ],
      // বিকেল ৩-৬
      afternoon: [
        "🌇 বিকেলের আকাশটা আজ তোমার হাসির মতো সুন্দর 🧡",
        "🍂 বিকেলের হাওয়ায় হারিয়ে যাক সব মন খারাপ 🌬️💖",
        "🌅 বিকেল মানেই একটু আড্ডা, একটু ভালোবাসা 💬✨",
        "🧡 সূর্য ডুবার আগের আলোটা ঠিক তোমার মতো মিষ্টি 🌇"
      ],
      // সন্ধ্যা ৬-৮
      evening: [
        "🌙 সন্ধ্যা নামছে, মনটা শান্ত করে নাও 🤲💖",
        "🕌 মাগরিবের আজান, নামাজটা পড়ে নিও 🤲",
        "🌆 সন্ধ্যার আলোয় তোমায় অনেক মিস করি 🥺💞",
        "✨ সন্ধ্যা মানেই দিনের সবচেয়ে সুন্দর সময়টা 🌙"
      ],
      // রাত ৮-১১
      night: [
        "🌃 রাতের আকাশে তারাদের ভিড়ে তোমায় খুঁজি ✨",
        "🌙 চাঁদের আলোয় ভেসে যাক সব দুঃখ 💙",
        "💫 রাতটা হোক শান্ত, স্বপ্নগুলো হোক রঙিন 🌸",
        "🌃 দিন শেষে একটু নিজের জন্য সময় রাখো 🫶"
      ],
      // গভীর রাত ১১-৫
      lateNight: [
        "🌌 গভীর রাত, ঘুমিয়ে পড়ো, স্বপ্নে দেখা হবে 💤",
        "🌙 রাত জাগা পাখিটা ঘুমিয়ে পড়ো এবার 😴💖",
        "✨ চাঁদটা আজ তোমার জন্য জেগে আছে 🌙",
        "💤 ঘুমাও, কালকের সকালটা তোমার জন্য অপেক্ষা করছে 🌅"
      ]
    };

    function getCaption(hour) {
      let arr;
      if (hour >= 5 && hour < 7) arr = captions.morning1;
      else if (hour >= 7 && hour < 12) arr = captions.morning2;
      else if (hour >= 12 && hour < 15) arr = captions.noon;
      else if (hour >= 15 && hour < 18) arr = captions.afternoon;
      else if (hour >= 18 && hour < 20) arr = captions.evening;
      else if (hour >= 20 && hour < 23) arr = captions.night;
      else arr = captions.lateNight;
      return arr[Math.floor(Math.random() * arr.length)];
    }

    setInterval(async () => {
      try {
        const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka" }));
        const hour = now.getHours();
        if (hour === lastSentHour) return;
        lastSentHour = hour;

        let h12 = hour % 12 || 12;
        let ampm = hour >= 12 ? "PM" : "AM";
        let m = now.getMinutes().toString().padStart(2, "0");
        const time = `${h12}:${m} ${ampm}`;

        const msg = `${getCaption(hour)}\n🕒 ${time}`;

        const threads = await api.getThreadList(100, null, ["INBOX"]);
        for (const t of threads) {
          if (t.isGroup) {
            try {
              await api.sendMessage(msg, t.threadID);
              await new Promise(r => setTimeout(r, 2000));
            } catch {}
          }
        }
        console.log("[AUTOTIMER]", time, msg);
      } catch (e) {
        console.log("AUTOTIMER ERROR:", e.message);
      }
    }, 60000);
  }
};
