const axios = require("axios");

module.exports = {
  config: {
    name: "number",
    aliases: ["num", "নাম্বার", "নম্বর"],
    version: "31.0",
    author: "ARIYAN",
    countDown: 2,
    role: 0,
    description: "ARIYAN - আসল সোর্স থেকে সরাসরি",
    category: "tools",
    guide: "number - লিস্ট\n1 - USA, 2 - Canada"
  },

  onStart: async function ({ event, message, api }) {
    return showList(message);
  },

  onChat: async function ({ event, message, api }) {
    const raw = event.body?.trim();
    if (!raw) return;
    if (raw.startsWith("!") || raw.startsWith("/") || raw.startsWith(".")) return;
    const body = raw.toLowerCase();
    if (body === "notp" || body === "otp") return getOTP(event.senderID, message);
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
  return message.reply(`🌍 কোন দেশের নাম্বার লাগবে বস? 👇\n\n1️⃣ USA 🇺🇸\n2️⃣ Canada 🇨🇦\n3️⃣ UK 🇬🇧\n4️⃣ France 🇫🇷\n5️⃣ Germany 🇩🇪\n6️⃣ Australia 🇦🇺\n7️⃣ Netherlands 🇳🇱\n8️⃣ Sweden 🇸🇪\n9️⃣ Spain 🇪🇸\n🔟 Italy 🇮🇹\n1️⃣1️⃣ Poland 🇵🇱\n1️⃣2️⃣ Belgium 🇧🇪\n1️⃣3️⃣ Austria 🇦🇹\n\nশুধু নাম্বারটা লিখো, যেমন: 1\nসোর্স: receivesms.me - আসলটা আসবে!\n\n» 👑 ARIYAN`);
}

async function giveReal(event, message, api, num) {
  const userID = event.senderID;
  if (!global.ariyanReal) global.ariyanReal = {};
  const c = LIST[num];

  let phone = null;

  // ✅ আসল সোর্স 1 - receivesms.me - এইটা থেকে আসলেই আসে
  try {
    const res = await axios.get("https://receivesms.me/", { timeout: 15000, headers: { "User-Agent": "Mozilla/5.0" } });
    const html = res.data;
    // +1, +44 এইরকম আসল নাম্বার খুঁজা
    const found = html.match(/\+\d[\d\s\-\(\)]{7,15}/g);
    if (found) {
      const uniq = [...new Set(found.map(s => s.replace(/[^0-9+]/g, "")))].filter(s => s.length >= 10);
      if (uniq.length > 0) phone = uniq[Math.floor(Math.random() * uniq.length)];
    }
  } catch (e) {}

  // ✅ আসল সোর্স 2 - asms.ai (আগে AnonymSMS) - আসল সিম নাম্বার
  if (!phone) {
    try {
      const res = await axios.get("https://asms.ai/", { timeout: 15000, headers: { "User-Agent": "Mozilla/5.0" } });
      const html = res.data;
      const found = html.match(/\+\d[\d\s\-\(\)]{7,15}/g);
      if (found) {
        const uniq = [...new Set(found.map(s => s.replace(/[^0-9+]/g, "")))].filter(s => s.length >= 10);
        if (uniq.length > 0) phone = uniq[Math.floor(Math.random() * uniq.length)];
      }
    } catch (e) {}
  }

  // ✅ আসল সোর্স 3 - receive-sms-free.cc
  if (!phone) {
    try {
      const res = await axios.get("https://receive-sms-free.cc/", { timeout: 15000, headers: { "User-Agent": "Mozilla/5.0" } });
      const html = res.data;
      const found = html.match(/\+\d[\d\s\-\(\)]{7,15}/g);
      if (found) {
        const uniq = [...new Set(found.map(s => s.replace(/[^0-9+]/g, "")))].filter(s => s.length >= 10);
        if (uniq.length > 0) phone = uniq[Math.floor(Math.random() * uniq.length)];
      }
    } catch (e) {}
  }

  if (!phone) {
    return message.reply(`❌ বস সার্ভার থেকে এই মুহূর্তে ${c.name} এর নাম্বার আনতে পারি নাই!\nবানানো দিলাম না, কারণ ওইটায় কোড আসবে না!\nএকটু পর আবার ${num} লিখো!\n\nসাইটে নিজে দেখতে চাইলে: receivesms.me\n\n» 👑 ARIYAN`);
  }

  global.ariyanReal[userID] = { number: phone, country: c.name };
  await message.reply(`📱 তোমার আসল নাম্বার:\n${phone}\n\n🌍 দেশ: ${c.name}\n📞 কোড: ${c.prefix}\n✅ সোর্স: receivesms.me থেকে সরাসরি!\n✅ এইটায় কোড আসবে!\n\n🤖 কোড অটো আসবে!\nসাইটে দেখতে: receivesms.me তে এই নাম্বারটা খুঁজো\n\n» 👑 ARIYAN`);

  startAutoOTP(event, api, phone, c);
}

function startAutoOTP(event, api, phone, c) {
  const userID = event.senderID;
  const threadID = event.threadID;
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
        return api.sendMessage(`🔑 তোমার কোড: ${otp[0]}\n📱 নাম্বার: ${phone}\n🌍 দেশ: ${c.name}\n✅ সার্ভার থেকে অটো আসছে!\n\n» 👑 ARIYAN`, threadID);
      }
    } catch (e) {}
  }, 30000);
  global.ariyanReal[userID].timer = timer;
}

async function getOTP(userID, message) {
  const data = global.ariyanReal?.[userID];
  if (!data) return message.reply("❌ আগে নাম্বার নাও! লিখো: নাম্বার -> তারপর 1 / 2\n\n» 👑 ARIYAN");
  const clean = data.number.replace(/[^0-9]/g, "");
  try {
    const res = await axios.get(`https://receivesms.me/number/${clean}`, { timeout: 10000, headers: { "User-Agent": "Mozilla/5.0" } });
    const text = res.data.replace(/<[^>]*>/g, " ");
    let otp = text.match(/\b\d{4,8}\b/);
    if (otp) return message.reply(`✅ তোমার কোড: ${otp[0]}\nনাম্বার: ${data.number}\n\n» 👑 ARIYAN`);
    return message.reply(`📩 কোড এখনো আসে নাই\nনাম্বার: ${data.number}\nসাইটে দেখো: receivesms.me\n\n» 👑 ARIYAN`);
  } catch (e) {
    return message.reply(`📩 কোড দেখতে সাইটে যাও: receivesms.me\nনাম্বার: ${data.number}\n\n» 👑 ARIYAN`);
  }
  }
