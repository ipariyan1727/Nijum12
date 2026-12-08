const axios = require("axios");

module.exports = {
  config: {
    name: "number",
    aliases: ["num", "নাম্বার", "নম্বর", "fb"],
    version: "62.0",
    author: "ARIYAN",
    countDown: 0,
    role: 0,
    description: "ARIYAN - কপি সহজ",
    category: "tools",
    guide: "number - লিস্ট\n1 - নাম্বার"
  },
  onStart: async function ({ event, message }) { return showList(message); },
  onChat: async function ({ event, message, api }) {
    const raw = event.body?.trim();
    if (!raw) return;
    if (raw.startsWith("!") || raw.startsWith("/") || raw.startsWith(".")) return;
    const body = raw.toLowerCase();
    if (body === "notp" || body === "otp" || body === "কোড") return getOTP(event, message, api);
    if (["number","num","নাম্বার","নম্বর","fb"].includes(raw) || ["number","num","নাম্বার","নম্বর"].includes(body) || body.startsWith("num") || body.startsWith("নাম্ব") || body.startsWith("নম্ব")) return showList(message);
    if (/^[0-9]{1,2}$/.test(raw)) {
      const num = parseInt(raw);
      if (num >= 1 && num <= 13) return giveCopyEasy(event, message, api, num);
    }
  }
};

const LIST = {
  1: { name: "USA", prefix: "+1" },
  2: { name: "Canada", prefix: "+1" },
  3: { name: "UK", prefix: "+44" },
  4: { name: "France", prefix: "+33" },
  5: { name: "Germany", prefix: "+49" },
  6: { name: "Australia", prefix: "+61" },
  7: { name: "Netherlands", prefix: "+31" },
  8: { name: "Sweden", prefix: "+46" },
  9: { name: "Spain", prefix: "+34" },
  10: { name: "Italy", prefix: "+39" },
  11: { name: "Poland", prefix: "+48" },
  12: { name: "Belgium", prefix: "+32" },
  13: { name: "Austria", prefix: "+43" },
};

async function showList(message) {
  return message.reply(`1 - USA\n2 - Canada\n3 - UK\n4 - France\n5 - Germany\n6 - Australia\n7 - Netherlands\n8 - Sweden\n9 - Spain\n10 - Italy\n11 - Poland\n12 - Belgium\n13 - Austria`);
}

async function fetchNumbers() {
  const now = Date.now();
  if (global.ariyanCache && (now - global.ariyanCache.time < 3*60*1000)) return global.ariyanCache.all;
  let all = [];
  const urls = ["https://www.receive-smss.com/", "https://receive-sms-free.cc/", "https://temp-number.org/"];
  const results = await Promise.all(urls.map(async (url) => {
    try {
      const res = await axios.get(url, { timeout: 7000, headers: { "User-Agent": "Mozilla/5.0" } });
      const found = String(res.data).match(/\+\d[\d\s\-\(\)]{7,15}/g) || [];
      return [...new Set(found.map(s => s.replace(/[^0-9+]/g, "")))].filter(s => s.length >= 10 && s.length <= 15);
    } catch (e) { return []; }
  }));
  for (const r of results) all.push(...r);
  all = [...new Set(all)];
  global.ariyanCache = { all, time: now };
  return all;
}

async function giveCopyEasy(event, message, api, num) {
  const userID = event.senderID;
  if (!global.ariyanReal) global.ariyanReal = {};
  if (!global.ariyanUsed) global.ariyanUsed = {};
  if (!global.ariyanUsed[num]) global.ariyanUsed[num] = [];
  const c = LIST[num];
  let all = await fetchNumbers();
  let filtered = c.prefix === "+1" ? all.filter(s => s.startsWith("+1")) : all.filter(s => s.startsWith(c.prefix));
  if (filtered.length === 0) return message.reply(`নাই`);
  let fresh = filtered.filter(n => !global.ariyanUsed[num].includes(n));
  if (fresh.length === 0) { global.ariyanUsed[num] = []; fresh = filtered; }
  const phone1 = fresh[Math.floor(Math.random() * fresh.length)];
  const fresh2 = fresh.filter(n => n !== phone1);
  const phone2 = fresh2.length > 0 ? fresh2[Math.floor(Math.random() * fresh2.length)] : null;
  const phones = phone2 ? [phone1, phone2] : [phone1];
  global.ariyanUsed[num].push(...phones);
  global.ariyanReal[userID] = { numbers: phones, number: phone1, country: c.name, threadID: event.threadID };

  // 🔥 কপি সহজ - ১টা ১টা করে আলাদা মেসেজ, কোনো ডিজাইন নাই!
  for (const p of phones) {
    await api.sendMessage(p, event.threadID);
    await new Promise(r => setTimeout(r, 300));
  }
  for (const p of phones) startOTP(event, api, p);
}

function startOTP(event, api, phone) {
  const threadID = event.threadID;
  let tries = 0;
  const clean = phone.replace(/[^0-9]/g, "");
  const timer = setInterval(async () => {
    tries++;
    if (tries > 15) { clearInterval(timer); return; }
    for (const base of ["https://www.receive-smss.com/number/", "https://receive-sms-free.cc/number/"]) {
      try {
        const res = await axios.get(`${base}${clean}`, { timeout: 7000, headers: { "User-Agent": "Mozilla/5.0" } });
        const text = String(res.data).replace(/<[^>]*>/g, " ");
        let m = text.match(/\b\d{5,6}\b/);
        if (m) {
          clearInterval(timer);
          // 🔥 কোডও আলাদা মেসেজে, কপি সহজ!
          return api.sendMessage(`${m[0]}`, threadID);
        }
      } catch (e) {}
    }
  }, 30000);
}

async function getOTP(event, message, api) {
  const userID = event.senderID;
  const data = global.ariyanReal?.[userID];
  if (!data) return message.reply(`নাই`);
  for (const p of data.numbers) {
    await api.sendMessage(p, event.threadID);
    await new Promise(r => setTimeout(r, 300));
  }
}
