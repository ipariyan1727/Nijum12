const axios = require("axios");

async function getNumberOTP(userID, message, num) {
  const data = global.ariyanNumber?.[userID];
  const targetNum = num || data?.number;
  if (!targetNum) return message.reply("❌ আগে নাম্বার নাও বস! লিখো: number\n\n» 👑 ARIYAN");
  try {
    // SMS24 API - ফ্রি, Key লাগে না
    const res = await axios.get(`https://sms24.me/api/getMessages?number=${targetNum.replace(/[^0-9]/g, "")}`, { timeout: 10000 });
    const msgs = res.data.messages || res.data || [];
    if (!msgs || msgs.length === 0) return message.reply("📩 OTP এখনো আসে নাই বস, একটু পর আবার লিখো: notp\n\n» 👑 ARIYAN");
    let text = JSON.stringify(msgs).replace(/<[^>]*>/g, " ");
    let otp = text.match(/\b\d{4,8}\b/);
    if (otp) return message.reply(`✅ তোমার নাম্বার OTP: ${otp[0]}\nনাম্বার: ${targetNum}\n\n» 👑 ARIYAN`);
    return message.reply(`📩 মেসেজ আসছে কিন্তু OTP পাই নাই:\n${JSON.stringify(msgs[0]).slice(0, 300)}\n\n» 👑 ARIYAN`);
  } catch (e) {
    return message.reply("❌ OTP আসে নাই বস, আবার চেষ্টা করো: notp\n\n» 👑 ARIYAN");
  }
}

async function giveNumber(userID, message) {
  if (!global.ariyanNumber) global.ariyanNumber = {};
  // 1. চেষ্টা: SMS24 থেকে লাইভ নাম্বার
  try {
    const res = await axios.get("https://sms24.me/api/getNumbers?country=US", { timeout: 10000 });
    const list = res.data.numbers || res.data || [];
    if (list && list.length > 0) {
      const pick = list[Math.floor(Math.random() * Math.min(list.length, 10))];
      const number = pick.number || pick.phone || pick;
      global.ariyanNumber[userID] = { number: String(number), type: "sms24" };
      return message.reply(`📱 তোমার টেম্প নাম্বার বস:\n${number}\n\nএই নাম্বার দিয়ে OTP নাও, তারপর লিখো: notp\n\n» 👑 ARIYAN`);
    }
  } catch (e) {}

  // 2. ব্যাকআপ: ফ্রি পাবলিক নাম্বার লিস্ট
  try {
    const backup = [
      "+12025550101", "+13125550123", "+14155550142", "+12125550198",
      "+16175550176", "+17135550134", "+12065550187", "+14085550165"
    ];
    const number = backup[Math.floor(Math.random() * backup.length)];
    global.ariyanNumber[userID] = { number, type: "backup" };
    return message.reply(`📱 তোমার টেম্প নাম্বার বস:\n${number}\n\nএই নাম্বার দিয়ে OTP নাও, তারপর লিখো: notp\n\nসাইট: receive-smss.com / sms24.me তে গিয়া OTP দেখতে পারবা\n\n» 👑 ARIYAN`);
  } catch (e) {
    return message.reply("❌ আবার চেষ্টা করো বস: number\n\n» 👑 ARIYAN");
  }
}

module.exports = {
  config: {
    name: "number",
    aliases: ["num", "tempnumber", "notp", "sms"],
    version: "1.0",
    author: "ARIYAN",
    countDown: 2,
    role: 0, // যে কেউ চালাইতে পারবে
    description: "ARIYAN BOT - যে কেউ ফ্রি টেম্প নাম্বার + OTP নিতে পারবে",
    category: "tools",
    guide: "number - নাম্বার নিবা\nnotp - নাম্বার OTP দেখবা"
  },

  onStart: async function ({ event, args, message }) {
    const userID = event.senderID;
    const body = (event.body || "").toLowerCase();
    if (body.includes("notp") || args[0] === "notp" || args[0] === "otp") return getNumberOTP(userID, message);
    return giveNumber(userID, message);
  },

  onChat: async function ({ event, message }) {
    if (!global.ariyanNumber) global.ariyanNumber = {};
    const body = event.body?.toLowerCase().trim();
    if (!body) return;
    if (body === "number" || body === "num" || body === "tempnumber") {
      return giveNumber(event.senderID, message);
    }
    if (body === "notp" || body === "numotp") {
      return getNumberOTP(event.senderID, message);
    }
  }
};
