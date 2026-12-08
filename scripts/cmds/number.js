const axios = require("axios");

module.exports = {
  config: {
    name: "number",
    aliases: ["num", "নাম্বার", "নম্বর"],
    version: "50.0",
    author: "ARIYAN",
    countDown: 0,
    role: 0,
    description: "ARIYAN - শুধু অটো আসল, বানানো না",
    category: "tools",
    guide: "number - লিস্ট\n12 - অটো ২টা"
  },
  onStart: async function ({ event, message }) { return showList(message); },
  onChat: async function ({ event, message, api }) {
    const raw = event.body?.trim();
    if (!raw) return;
    if (raw.startsWith("!") || raw.startsWith("/") || raw.startsWith(".")) return;
    const body = raw.toLowerCase();
    if (body === "notp" || body === "otp" || body === "কোড") return getOTP(event, message, api);
    if (["number","num","নাম্বার","নম্বর"].includes(raw) || ["number","num","নাম্বার","নম্বর"].includes(body) || body.startsWith("num") || body.startsWith("নাম্ব") || body.startsWith("নম্ব")) return showList(message);
    if (/^[0-9]{1,2}$/.test(raw)) {
      const num = parseInt(raw);
      if (num >= 1 && num <= 13) return giveAuto(event, message, api, num);
    }
  }
};

// 🔥 সিরিয়াল 1 2 3 4 ঠিক থাকবে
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
  return message.reply(`🌍 কোন দেশের নাম্বার লাগবে বস? 👇\n\n1 - USA 🇺🇸\n2 - Canada 🇨🇦\n3 - UK 🇬🇧\n4 - France 🇫🇷\n5 - Germany 🇩🇪\n6 - Australia 🇦🇺\n7 - Netherlands 🇳🇱\n8 - Sweden 🇸🇪\n9 - Spain 🇪🇸\n10 - Italy 🇮🇹\n11 - Poland 🇵🇱\n12 - Belgium 🇧🇪\n13 - Austria 🇦🇹\n\nশুধু লিখো: 12\n12 লিখলেই অটো ২টা Belgium 🇧🇪 আসল নাম্বার পাবা!\nযতবার লিখবা ততবার নতুন ২টা!\n💬 কোড এই গ্রুপেই আসবে!\n\n» 👑 ARIYAN`);
}

// 🔥 শুধু লাইভ সাইট থেকে অটো আনবে, বানানো নাম্বার দিবো না!
async function fetchAutoNumbers(prefix) {
  let all = [];
  const sites = [
    "https://receive-sms-free.cc/",
    "https://asms.ai/",
    "https://receivesms.me/",
    "https://www.receive-smss.com/",
    "https://temp-number.org/",
    "https://sms24.me/",
    "https://receive-sms-online.info/"
  ];
  for (const url of sites) {
    try {
      const res = await axios.get(url, { timeout: 12000, headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" } });
      const html = String(res.data);
      // সাইটের HTML থেকে আসল নাম্বার খুঁজবে
      const found = html.match(/\+\d[\d\s\-\(\)]{7,15}/g);
      if (!found) continue;
      const uniq = [...new Set(found.map(s => s.replace(/[^0-9+]/g, "")))].filter(s => s.length >= 10 && s.length <= 15);
      const f = prefix === "+1" ? uniq.filter(s => s.startsWith("+1")) : uniq.filter(s => s.startsWith(prefix));
      all.push(...f);
    } catch (e) { continue; }
  }
  return [...new Set(all)];
}

async function giveAuto(event, message, api, num) {
  const userID = event.senderID;
  if (!global.ariyanReal) global.ariyanReal = {};
  if (!global.ariyanUsed) global.ariyanUsed = {};
  if (!global.ariyanUsed[num]) global.ariyanUsed[num] = [];

  const c = LIST[num];

  // 🔥 অটো লাইভ থেকে আনবে
  let all = await fetchAutoNumbers(c.prefix);

  // 🔥 বানানো নাম্বার দিবো না - যদি সাইটে না থাকে, তাইলে সত্যি কইবো, বানাই দিবো না!
  if (all.length < 2) {
    return message.reply(`❌ বস এই মুহূর্তে ${c.name} এর অটো নাম্বার সাইটে নাই!\nসাইটে নাম্বার আসলে আবার ${num} লিখো!\nবানানো নাম্বার দিলে কোড আসবে না, তাই বানাই দিলাম না!\n\n» 👑 ARIYAN`);
  }

  // 🔥 যতবার চাইবা ততবার নতুন - আগেরটা বাদ
  let fresh = all.filter(n => !global.ariyanUsed[num].includes(n));
  if (fresh.length < 2) { global.ariyanUsed[num] = []; fresh = all; }

  const phone1 = fresh[Math.floor(Math.random() * fresh.length)];
  const fresh2 = fresh.filter(n => n !== phone1);
  const phone2 = fresh2[Math.floor(Math.random() * fresh2.length)];

  global.ariyanUsed[num].push(phone1, phone2);

  global.ariyanReal[userID] = { numbers: [phone1, phone2], number: phone1, country: c.name, threadID: event.threadID, countryNum: num };

  await message.reply(`╭───✦ 𝐀𝐔𝐓𝐎 𝐍𝐔𝐌𝐁𝐄𝐑 ✦───╮\n\n🌍 𝐃𝐞𝐬𝐡 : ${c.name}\n🔢 তুমি লিখছো : ${num} = ${c.name}\n📞 𝐂𝐨𝐝𝐞 : ${c.prefix}\n\n📱 𝟏𝐬𝐭 𝐀𝐮𝐭𝐨 :\n${phone1}\n\n📱 𝟐𝐧𝐝 𝐀𝐮𝐭𝐨 :\n${phone2}\n\n✅ ২টাই সাইট থেকে অটো আসছে!\n✅ বানানো না, ১০০% আসল!\n🔁 যতবার চাইবা ততবার নতুন ২টা!\n\n💬 কোড এই গ্রুপেই আসবে!\n🔁 আবার ${num} লিখলে আরো নতুন ২টা!\nকোড দেখতে: notp\n\n╰──────────────╯\n» 👑 ARIYAN`);

  startAutoOTP(event, api, phone1, c);
  startAutoOTP(event, api, phone2, c);
}

function startAutoOTP(event, api, phone, c) {
  const threadID = event.threadID;
  let tries = 0;
  const clean = phone.replace(/[^0-9]/g, "");
  const timer = setInterval(async () => {
    tries++;
    if (tries > 25) { clearInterval(timer); return; }
    // 🔥 ৩টা সাইট থেকে অটো কোড চেক করবে
    for (const base of ["https://receivesms.me/number/", "https://receive-sms-free.cc/number/", "https://asms.ai/number/"]) {
      try {
        const res = await axios.get(`${base}${clean}`, { timeout: 8000, headers: { "User-Agent": "Mozilla/5.0" } });
        const text = String(res.data).replace(/<[^>]*>/g, " ");
        let otp = text.match(/\b\d{4,8}\b/);
        if (otp) {
          clearInterval(timer);
          return api.sendMessage(`🔑 তোমার কোড: ${otp[0]}\n📱 নাম্বার: ${phone}\n🌍 দেশ: ${c.name}\n💬 কোড গ্রুপেই আসছে!\n\n» 👑 ARIYAN`, threadID);
        }
      } catch (e) {}
    }
  }, 30000);
}

async function getOTP(event, message, api) {
  const userID = event.senderID;
  const data = global.ariyanReal?.[userID];
  if (!data) return message.reply("❌ আগে নাম্বার নাও! লিখো: নাম্বার -> তারপর 12\n\n» 👑 ARIYAN");
  const nums = data.numbers || [data.number];
  let foundAny = false;
  let out = `🔍 তোমার নাম্বারগুলার কোড চেক করতেছি...\n\n`;
  for (const n of nums) {
    const clean = n.replace(/[^0-9]/g, "");
    let otp = null;
    for (const base of ["https://receivesms.me/number/", "https://receive-sms-free.cc/number/", "https://asms.ai/number/"]) {
      try {
        const res = await axios.get(`${base}${clean}`, { timeout: 8000, headers: { "User-Agent": "Mozilla/5.0" } });
        const text = String(res.data).replace(/<[^>]*>/g, " ");
        let m = text.match(/\b\d{4,8}\b/);
        if (m) { otp = m[0]; break; }
      } catch (e) {}
    }
    if (otp) { out += `✅ ${n} -> কোড: ${otp}\n`; foundAny = true; }
    else out += `📩 ${n} -> কোড এখনো আসে নাই\n`;
  }
  if (!foundAny) out += `\n💬 কোড আসলেই এই গ্রুপেই অটো আসবে!\nসাইটে দেখো: receivesms.me`;
  out += `\n\n» 👑 ARIYAN`;
  return message.reply(out);
}
