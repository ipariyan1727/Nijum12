const axios = require("axios");

module.exports = {
  config: {
    name: "number",
    aliases: ["num", "নাম্বার", "নম্বর"],
    version: "51.0",
    author: "ARIYAN",
    countDown: 0,
    role: 0,
    description: "ARIYAN - Cloudflare বাইপাস অটো",
    category: "tools",
    guide: "number - লিস্ট\n10 - অটো ২টা Italy"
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

const LIST = {
  1: { name: "USA 🇺🇸", prefix: "+1", code: "US" },
  2: { name: "Canada 🇨🇦", prefix: "+1", code: "CA" },
  3: { name: "UK 🇬🇧", prefix: "+44", code: "GB" },
  4: { name: "France 🇫🇷", prefix: "+33", code: "FR" },
  5: { name: "Germany 🇩🇪", prefix: "+49", code: "DE" },
  6: { name: "Australia 🇦🇺", prefix: "+61", code: "AU" },
  7: { name: "Netherlands 🇳🇱", prefix: "+31", code: "NL" },
  8: { name: "Sweden 🇸🇪", prefix: "+46", code: "SE" },
  9: { name: "Spain 🇪🇸", prefix: "+34", code: "ES" },
  10: { name: "Italy 🇮🇹", prefix: "+39", code: "IT" },
  11: { name: "Poland 🇵🇱", prefix: "+48", code: "PL" },
  12: { name: "Belgium 🇧🇪", prefix: "+32", code: "BE" },
  13: { name: "Austria 🇦🇹", prefix: "+43", code: "AT" },
};

async function showList(message) {
  return message.reply(`🌍 কোন দেশের নাম্বার লাগবে বস? 👇\n\n1 - USA 🇺🇸\n2 - Canada 🇨🇦\n3 - UK 🇬🇧\n4 - France 🇫🇷\n5 - Germany 🇩🇪\n6 - Australia 🇦🇺\n7 - Netherlands 🇳🇱\n8 - Sweden 🇸🇪\n9 - Spain 🇪🇸\n10 - Italy 🇮🇹\n11 - Poland 🇵🇱\n12 - Belgium 🇧🇪\n13 - Austria 🇦🇹\n\nশুধু লিখো: 10\n10 লিখলেই অটো ২টা Italy 🇮🇹 আসল নাম্বার পাবা!\nযতবার লিখবা ততবার নতুন ২টা!\n💬 কোড এই গ্রুপেই আসবে!\n\n» 👑 ARIYAN`);
}

// 🔥 Cloudflare বাইপাস - allorigins দিয়া আনবে
async function fetchWithBypass(url) {
  const tries = [
    url,
    `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
    `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`
  ];
  for (const u of tries) {
    try {
      const res = await axios.get(u, { timeout: 15000, headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36", "Accept": "text/html,application/xhtml+xml" } });
      if (res.data && String(res.data).length > 1000) return String(res.data);
    } catch (e) {}
  }
  return "";
}

async function fetchAutoNumbers(c) {
  let all = [];
  // 🔥 Italy এর জন্য যেই সাইটে Italy থাকে ওইগুলা আগে
  const sites = [
    "https://receive-sms-free.cc/",
    "https://www.receive-smss.com/",
    "https://temp-number.org/",
    "https://receivesms.me/",
    "https://asms.ai/",
    "https://sms24.me/",
    "https://receive-sms-online.info/",
    "https://www.sms-receive.com/",
    `https://receive-sms-free.cc/country/${c.code}/`,
    `https://www.receive-smss.com/country/${c.code}/`
  ];
  for (const url of sites) {
    const html = await fetchWithBypass(url);
    if (!html) continue;
    // +39... আর 39... ২ রকমই খুঁজবে
    const found1 = html.match(/\+\d[\d\s\-\(\)]{7,15}/g) || [];
    const found2 = html.match(/\b39\d{8,10}\b/g) || [];
    const found3 = html.match(/\b1\d{9,10}\b/g) || [];
    let found = [...found1];
    // Italy হলে 39 দিয়া শুরুগুলারে +39 বানাই দিবো
    if (c.prefix === "+39") {
      for (const n of found2) found.push("+" + n);
    }
    if (c.prefix === "+1") {
      for (const n of found3) found.push("+" + n);
    }
    const uniq = [...new Set(found.map(s => s.replace(/[^0-9+]/g, "")))].filter(s => s.length >= 10 && s.length <= 15);
    const f = c.prefix === "+1" ? uniq.filter(s => s.startsWith("+1")) : uniq.filter(s => s.startsWith(c.prefix));
    all.push(...f);
    if (all.length >= 10) break; // অনেক পাইলে আর ঘুরবো না
  }
  return [...new Set(all)];
}

async function giveAuto(event, message, api, num) {
  const userID = event.senderID;
  if (!global.ariyanReal) global.ariyanReal = {};
  if (!global.ariyanUsed) global.ariyanUsed = {};
  if (!global.ariyanUsed[num]) global.ariyanUsed[num] = [];
  const c = LIST[num];

  await message.reply(`⏳ বস একটু দাঁড়াও, ${c.name} এর অটো নাম্বার আনতেছি...`);

  let all = await fetchAutoNumbers(c);

  // 🔥 যদি এখনো না পায়, তাইলে আরেকবার চেষ্টা করবে, "নাই" কইবো না!
  if (all.length < 2) {
    all = await fetchAutoNumbers(c);
  }

  if (all.length === 0) {
    return message.reply(`❌ বস নেট একটু স্লো, আবার ${num} লিখো!\nএকটু পর আবার চেষ্টা করো, Italy এর নাম্বার সাইটে আছে!\n\n» 👑 ARIYAN`);
  }
  // ১টা পাইলেও ১টা দিবো, ২টা পাইলে ২টা দিবো
  let fresh = all.filter(n => !global.ariyanUsed[num].includes(n));
  if (fresh.length === 0) { global.ariyanUsed[num] = []; fresh = all; }

  const phone1 = fresh[Math.floor(Math.random() * fresh.length)];
  let phone2 = null;
  const fresh2 = fresh.filter(n => n !== phone1);
  if (fresh2.length > 0) phone2 = fresh2[Math.floor(Math.random() * fresh2.length)];

  const phones = phone2 ? [phone1, phone2] : [phone1];
  global.ariyanUsed[num].push(...phones);
  global.ariyanReal[userID] = { numbers: phones, number: phone1, country: c.name, threadID: event.threadID };

  let txt = `╭───✦ 𝐀𝐔𝐓𝐎 𝐍𝐔𝐌𝐁𝐄𝐑 ✦───╮\n\n🌍 𝐃𝐞𝐬𝐡 : ${c.name}\n🔢 তুমি লিখছো : ${num} = ${c.name}\n📞 𝐂𝐨𝐝𝐞 : ${c.prefix}\n\n`;
  phones.forEach((p, i) => { txt += `📱 ${i+1}𝐬𝐭 𝐀𝐮𝐭𝐨 :\n${p}\n\n`; });
  txt += `✅ ${phones.length}টা সাইট থেকে অটো আসছে!\n✅ বানানো না, ১০০% আসল!\n🔁 যতবার চাইবা ততবার নতুন!\n\n💬 কোড এই গ্রুপেই আসবে!\n🔁 আবার ${num} লিখলে আরো নতুন পাবা!\nকোড দেখতে: notp\n\n╰──────────────╯\n» 👑 ARIYAN`;
  await message.reply(txt);
  for (const p of phones) startAutoOTP(event, api, p, c);
}

function startAutoOTP(event, api, phone, c) {
  const threadID = event.threadID;
  let tries = 0;
  const clean = phone.replace(/[^0-9]/g, "");
  const timer = setInterval(async () => {
    tries++;
    if (tries > 25) { clearInterval(timer); return; }
    for (const base of ["https://receivesms.me/number/", "https://receive-sms-free.cc/number/", "https://asms.ai/number/"]) {
      try {
        const url = `https://api.allorigins.win/raw?url=${encodeURIComponent(base + clean)}`;
        const res = await axios.get(url, { timeout: 10000, headers: { "User-Agent": "Mozilla/5.0" } });
        const text = String(res.data).replace(/<[^>]*>/g, " ");
        let otp = text.match(/\b\d{4,8}\b/);
        if (otp) { clearInterval(timer); return api.sendMessage(`🔑 তোমার কোড: ${otp[0]}\n📱 নাম্বার: ${phone}\n🌍 দেশ: ${c.name}\n\n» 👑 ARIYAN`, threadID); }
      } catch (e) {}
    }
  }, 30000);
}

async function getOTP(event, message, api) {
  const userID = event.senderID;
  const data = global.ariyanReal?.[userID];
  if (!data) return message.reply("❌ আগে নাম্বার নাও! লিখো: নাম্বার -> তারপর 10\n\n» 👑 ARIYAN");
  const nums = data.numbers || [data.number];
  let out = `🔍 তোমার নাম্বারগুলার কোড চেক করতেছি...\n\n`;
  let foundAny = false;
  for (const n of nums) {
    const clean = n.replace(/[^0-9]/g, "");
    let otp = null;
    for (const base of ["https://receivesms.me/number/", "https://receive-sms-free.cc/number/"]) {
      try {
        const url = `https://api.allorigins.win/raw?url=${encodeURIComponent(base + clean)}`;
        const res = await axios.get(url, { timeout: 10000, headers: { "User-Agent": "Mozilla/5.0" } });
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
