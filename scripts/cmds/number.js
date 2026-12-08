const axios = require("axios");

module.exports = {
  config: {
    name: "number",
    aliases: ["num", "নাম্বার", "নম্বর"],
    version: "52.0",
    author: "ARIYAN",
    countDown: 0,
    role: 0,
    description: "ARIYAN - FAST অটো",
    category: "tools",
    guide: "number - লিস্ট\n10 - ফাস্ট ২টা"
  },
  onStart: async function ({ event, message }) { return showList(message); },
  onChat: async function ({ event, message, api }) {
    const raw = event.body?.trim();
    if (!raw) return;
    if (raw.startsWith("!") || raw.startsWith("/") || raw.startsWith(".")) return;
    const body = raw.toLowerCase();
    if (body === "notp" || body === "otp" || body === "কোড") return getOTP(event, message);
    if (["number","num","নাম্বার","নম্বর"].includes(raw) || ["number","num","নাম্বার","নম্বর"].includes(body) || body.startsWith("num") || body.startsWith("নাম্ব") || body.startsWith("নম্ব")) return showList(message);
    if (/^[0-9]{1,2}$/.test(raw)) {
      const num = parseInt(raw);
      if (num >= 1 && num <= 13) return giveFast(event, message, api, num);
    }
  }
};

const LIST = {
  1: { name: "USA 🇺🇸", prefix: "+1" },
  2: { name: "Canada 🇨🇦", prefix: "+1" },
  3: { name: "UK 🇬🇧", prefix: "+44" },
  4: { name: "France 🇫🇷", prefix: "+33" },
  5: { name: "Germany 🇩🇪", prefix: "+49" },
  6: { name: "Australia 🇦🇺", prefix: "+61" },
  7: { name: "Netherlands 🇳🇱", prefix: "+31" },
  8: { name: "Sweden 🇸🇪", prefix: "+46" },
  9: { name: "Spain 🇪🇸", prefix: "+34" },
  10: { name: "Italy 🇮🇹", prefix: "+39" },
  11: { name: "Poland 🇵🇱", prefix: "+48" },
  12: { name: "Belgium 🇧🇪", prefix: "+32" },
  13: { name: "Austria 🇦🇹", prefix: "+43" },
};

async function showList(message) {
  return message.reply(`🌍 কোন দেশের নাম্বার লাগবে বস? 👇\n\n1 - USA 🇺🇸\n2 - Canada 🇨🇦\n3 - UK 🇬🇧\n4 - France 🇫🇷\n5 - Germany 🇩🇪\n6 - Australia 🇦🇺\n7 - Netherlands 🇳🇱\n8 - Sweden 🇸🇪\n9 - Spain 🇪🇸\n10 - Italy 🇮🇹\n11 - Poland 🇵🇱\n12 - Belgium 🇧🇪\n13 - Austria 🇦🇹\n\nশুধু লিখো: 10\n\n» 👑 ARIYAN`);
}

// 🔥 FAST - ১ বার আনবে, ৫ মিনিট মনে রাখবে, বার বার সাইটে যাবে না!
async function getFastNumbers(prefix) {
  const now = Date.now();
  if (global.ariyanCache && global.ariyanCache.time && (now - global.ariyanCache.time < 5*60*1000)) {
    return global.ariyanCache.all;
  }
  let all = [];
  try {
    // 🔥 শুধু ১টা ফাস্ট API, ৫ সেকেন্ডের বেশি লাগবে না!
    const res = await axios.get("https://receive-sms-free.cc/", { timeout: 5000, headers: { "User-Agent": "Mozilla/5.0" } });
    const html = String(res.data);
    const found = html.match(/\+\d[\d\s\-\(\)]{7,15}/g) || [];
    const uniq = [...new Set(found.map(s => s.replace(/[^0-9+]/g, "")))].filter(s => s.length >= 10 && s.length <= 15);
    all = uniq;
  } catch (e) {}
  // ২য় চেষ্টা - যদি ১ম টা ফেইল করে
  if (all.length < 5) {
    try {
      const res2 = await axios.get("https://www.receive-smss.com/", { timeout: 5000, headers: { "User-Agent": "Mozilla/5.0" } });
      const html2 = String(res2.data);
      const found2 = html2.match(/\+\d[\d\s\-\(\)]{7,15}/g) || [];
      const uniq2 = [...new Set(found2.map(s => s.replace(/[^0-9+]/g, "")))].filter(s => s.length >= 10 && s.length <= 15);
      all = [...new Set([...all, ...uniq2])];
    } catch (e) {}
  }
  global.ariyanCache = { all, time: now };
  return all;
}

async function giveFast(event, message, api, num) {
  const userID = event.senderID;
  if (!global.ariyanReal) global.ariyanReal = {};
  if (!global.ariyanUsed) global.ariyanUsed = {};
  if (!global.ariyanUsed[num]) global.ariyanUsed[num] = [];
  const c = LIST[num];

  // 🔥 দাঁড়াও লিখবো না, সাথে সাথে দিবো!
  let all = await getFastNumbers(c.prefix);
  let filtered = c.prefix === "+1" ? all.filter(s => s.startsWith("+1")) : all.filter(s => s.startsWith(c.prefix));

  if (filtered.length < 2) {
    return message.reply(`❌ বস এই মুহূর্তে ${c.name} এর নাম্বার সাইটে কম আছে, ১ মিনিট পর আবার ${num} লিখো!\n\n» 👑 ARIYAN`);
  }

  let fresh = filtered.filter(n => !global.ariyanUsed[num].includes(n));
  if (fresh.length < 2) { global.ariyanUsed[num] = []; fresh = filtered; }

  const phone1 = fresh[Math.floor(Math.random() * fresh.length)];
  const phone2 = fresh.filter(n => n !== phone1)[Math.floor(Math.random() * (fresh.length - 1))];

  global.ariyanUsed[num].push(phone1, phone2);
  global.ariyanReal[userID] = { numbers: [phone1, phone2], number: phone1, country: c.name, threadID: event.threadID };

  await message.reply(`╭───✦ 𝐅𝐀𝐒𝐓 𝐍𝐔𝐌𝐁𝐄𝐑 ✦───╮\n\n🌍 𝐃𝐞𝐬𝐡 : ${c.name}\n🔢 তুমি লিখছো : ${num} = ${c.name}\n\n📱 𝟏𝐬𝐭 :\n${phone1}\n\n📱 𝟐𝐧𝐝 :\n${phone2}\n\n✅ ২টাই সাইট থেকে অটো, বানানো না!\n🔁 যতবার চাইবা ততবার নতুন ২টা!\n💬 কোড এই গ্রুপেই আসবে!\nকোড দেখতে: notp\n\n╰──────────────╯\n» 👑 ARIYAN`);
  startOTP(event, api, phone1, c);
  startOTP(event, api, phone2, c);
}

function startOTP(event, api, phone, c) {
  const threadID = event.threadID;
  let tries = 0;
  const clean = phone.replace(/[^0-9]/g, "");
  const timer = setInterval(async () => {
    tries++;
    if (tries > 10) { clearInterval(timer); return; }
    try {
      const res = await axios.get(`https://receive-sms-free.cc/number/${clean}`, { timeout: 5000, headers: { "User-Agent": "Mozilla/5.0" } });
      const text = String(res.data).replace(/<[^>]*>/g, " ");
      let otp = text.match(/\b\d{4,8}\b/);
      if (otp) { clearInterval(timer); return api.sendMessage(`🔑 তোমার কোড: ${otp[0]}\n📱 নাম্বার: ${phone}\n🌍 দেশ: ${c.name}\n\n» 👑 ARIYAN`, threadID); }
    } catch (e) {}
  }, 30000);
}

async function getOTP(event, message) {
  const userID = event.senderID;
  const data = global.ariyanReal?.[userID];
  if (!data) return message.reply("❌ আগে নাম্বার নাও! লিখো: নাম্বার -> তারপর 10\n\n» 👑 ARIYAN");
  return message.reply(`তোমার ২টা নাম্বার:\n${data.numbers.join("\n")}\n\nকোড আসলেই গ্রুপে অটো আসবে!\nসাইটে দেখো: receive-sms-free.cc\n\n» 👑 ARIYAN`);
       }
