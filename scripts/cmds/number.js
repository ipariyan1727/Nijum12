const axios = require("axios");

module.exports = {
  config: {
    name: "number",
    aliases: ["num", "নাম্বার", "নম্বর"],
    version: "33.0",
    author: "ARIYAN",
    countDown: 2,
    role: 0,
    description: "ARIYAN - কোড গ্রুপে আসবে",
    category: "tools",
    guide: "number - লিস্ট\n1 - USA\nকোড গ্রুপেই আসবে"
  },

  onStart: async function ({ event, message, api }) {
    return showList(message);
  },

  onChat: async function ({ event, message, api }) {
    const raw = event.body?.trim();
    if (!raw) return;
    if (raw.startsWith("!") || raw.startsWith("/") || raw.startsWith(".")) return;
    const body = raw.toLowerCase();

    // OTP গ্রুপ সেট করা - গ্রুপে লিখো: otp group
    if (body === "otp group" || body === "otp গ্রুপ" || body === "group") {
      if (!global.ariyanGroup) global.ariyanGroup = {};
      global.ariyanGroup[event.senderID] = event.threadID;
      return message.reply(`✅ OTP গ্রুপ সেট হইছে বস!\n\nএখন থেকে তোমার কোড এই গ্রুপেই আসবে!\nনাম্বার নাও: নাম্বার -> 1 / 2\n\n» 👑 ARIYAN`);
    }

    if (body === "notp" || body === "otp") return getOTP(event, message);
    if (["number","num","নাম্বার","নম্বর"].includes(raw) || ["number","num","নাম্বার","নম্বর"].includes(body) || body.startsWith("num") || body.startsWith("নাম্ব") || body.startsWith("নম্ব")) {
      return showList(message);
    }
    if (/^[0-9]{1,2}$/.test(raw)) {
      const num = parseInt(raw);
      if (num >= 1 && num <= 13) return giveReal(event, message, api, num);
    }
  }
};

const LIST = {
  1: { name: "USA 🇺🇸", code: "US", prefix: "+1" },
  2: { name: "Canada 🇨🇦", code: "CA", prefix: "+1" },
  3: { name: "UK 🇬🇧", code: "GB", prefix: "+44" },
  4: { name: "France 🇫🇷", code: "FR", prefix: "+33" },
  5: { name: "Germany 🇩🇪", code: "DE", prefix: "+49" },
  6: { name: "Australia 🇦🇺", code: "AU", prefix: "+61" },
  7: { name: "Netherlands 🇳🇱", code: "NL", prefix: "+31" },
  8: { name: "Sweden 🇸🇪", code: "SE", prefix: "+46" },
  9: { name: "Spain 🇪🇸", code: "ES", prefix: "+34" },
  10: { name: "Italy 🇮🇹", code: "IT", prefix: "+39" },
  11: { name: "Poland 🇵🇱", code: "PL", prefix: "+48" },
  12: { name: "Belgium 🇧🇪", code: "BE", prefix: "+32" },
  13: { name: "Austria 🇦🇹", code: "AT", prefix: "+43" },
};

async function showList(message) {
  return message.reply(`🌍 কোন দেশের নাম্বার লাগবে বস? 👇\n\n1️⃣ USA 🇺🇸\n2️⃣ Canada 🇨🇦\n3️⃣ UK 🇬🇧\n4️⃣ France 🇫🇷\n5️⃣ Germany 🇩🇪\n6️⃣ Australia 🇦🇺\n7️⃣ Netherlands 🇳🇱\n8️⃣ Sweden 🇸🇪\n9️⃣ Spain 🇪🇸\n🔟 Italy 🇮🇹\n1️⃣1️⃣ Poland 🇵🇱\n1️⃣2️⃣ Belgium 🇧🇪\n1️⃣3️⃣ Austria 🇦🇹\n\nশুধু নাম্বারটা লিখো, যেমন: 10\n💬 কোড এই গ্রুপেই আসবে!\n\n» 👑 ARIYAN`);
}

async function giveReal(event, message, api, num) {
  const userID = event.senderID;
  if (!global.ariyanReal) global.ariyanReal = {};
  const c = LIST[num];

  let phone = null;
  async function fetchFiltered(url) {
    try {
      const res = await axios.get(url, { timeout: 15000, headers: { "User-Agent": "Mozilla/5.0" } });
      const html = res.data;
      const found = html.match(/\+\d[\d\s\-\(\)]{7,15}/g);
      if (!found) return null;
      const uniq = [...new Set(found.map(s => s.replace(/[^0-9+]/g, "")))].filter(s => s.length >= 10);
      if (c.prefix === "+1") {
        const usca = uniq.filter(s => s.startsWith("+1"));
        if (usca.length > 0) return usca[Math.floor(Math.random() * usca.length)];
      } else {
        const matched = uniq.filter(s => s.startsWith(c.prefix));
        if (matched.length > 0) return matched[Math.floor(Math.random() * matched.length)];
      }
      return null;
    } catch (e) { return null; }
  }

  phone = await fetchFiltered("https://receivesms.me/");
  if (!phone) phone = await fetchFiltered("https://asms.ai/");
  if (!phone) phone = await fetchFiltered("https://receive-sms-free.cc/");

  if (!phone) {
    return message.reply(`❌ বস সার্ভারে ${c.name} এর নাম্বার নাই!\nএকটু পর আবার ${num} লিখো!\n\n» 👑 ARIYAN`);
  }

  // 🔥 গ্রুপে কোড আসবে - যেই গ্রুপে নাম্বার নিছো ওই গ্রুপের ID সেভ
  global.ariyanReal[userID] = { number: phone, country: c.name, threadID: event.threadID };

  await message.reply(`📱 তোমার আসল নাম্বার:\n${phone}\n\n🌍 দেশ: ${c.name}\n📞 কোড: ${c.prefix}\n✅ দেশ মিলিয়ে দেওয়া হইছে!\n\n💬 কোড এই গ্রুপেই আসবে!\n🤖 অটো আসবে, কিছু লিখা লাগবে না!\n\n» 👑 ARIYAN`);

  startAutoOTP(event, api, phone, c);
}

function startAutoOTP(event, api, phone, c) {
  const userID = event.senderID;
  const threadID = event.threadID; // 👈 যেই গ্রুপে চাইছো ওই গ্রুপেই যাবে
  if (global.ariyanReal[userID]?.timer) clearInterval(global.ariyanReal[userID].timer);
  let tries = 0;
  const clean = phone.replace(/[^0-9]/g, "");
  const timer = setInterval(async () => {
    tries++;
    if (tries > 20) { clearInterval(timer); return; }
    try {
      const res = await axios.get(`https://receivesms.me/number/${clean}`, { timeout: 10000, headers: { "User-Agent": "Mozilla/5.0" } });
      const text = res.data.replace(/<[^>]*>/g, " ");
      let otp = text.match(/\b\d{4,8}\b/);
      if (otp) {
        clearInterval(timer);
        // 🔥 কোড গ্রুপে পাঠানো
        return api.sendMessage(`╭───✦ 𝐎𝐓𝐏 𝐆𝐑𝐎𝐔𝐏 ✦───╮\n\n🔑 𝐂𝐨𝐝𝐞 : ${otp[0]}\n📱 𝐍𝐮𝐦𝐛𝐞𝐫 : ${phone}\n🌍 𝐂𝐨𝐮𝐧𝐭𝐫𝐲 : ${c.name}\n💬 গ্রুপে কোড চলে আসছে!\n\n╰──────────────╯\n» 👑 𝐀𝐑𝐈𝐘𝐀𝐍`, threadID);
      }
    } catch (e) {}
  }, 30000);
  global.ariyanReal[userID].timer = timer;
}

async function getOTP(event, message) {
  const userID = event.senderID;
  const data = global.ariyanReal?.[userID];
  if (!data) return message.reply("❌ আগে নাম্বার নাও! লিখো: নাম্বার -> তারপর 1 / 2\n\n» 👑 ARIYAN");
  const clean = data.number.replace(/[^0-9]/g, "");
  try {
    const res = await axios.get(`https://receivesms.me/number/${clean}`, { timeout: 10000, headers: { "User-Agent": "Mozilla/5.0" } });
    const text = res.data.replace(/<[^>]*>/g, " ");
    let otp = text.match(/\b\d{4,8}\b/);
    if (otp) return message.reply(`✅ তোমার কোড: ${otp[0]}\nনাম্বার: ${data.number}\n💬 কোড এই গ্রুপেই আসছে!\n\n» 👑 ARIYAN`);
    return message.reply(`📩 কোড এখনো আসে নাই\nনাম্বার: ${data.number}\n💬 কোড এই গ্রুপেই অটো আসবে!\n\n» 👑 ARIYAN`);
  } catch (e) {
    return message.reply(`📩 কোড দেখতে সাইটে যাও: receivesms.me\nনাম্বার: ${data.number}\n\n» 👑 ARIYAN`);
  }
                        }
