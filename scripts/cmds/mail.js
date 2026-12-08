const axios = require("axios");

async function getOTP(userID, message) {
  const data = global.ariyanMail?.[userID];
  if (!data) return message.reply("❌ আগে মেইল নাও বস! লিখো: mail\n\n» 👑 ARIYAN");
  try {
    if (data.type === "guerrilla") {
      const res = await axios.get(`https://api.guerrillamail.com/ajax.php?f=get_email_list&offset=0&seq=0&sid_token=${data.sid_token}`, { timeout: 10000 });
      const list = res.data.list || [];
      if (list.length === 0) return message.reply("📩 OTP এখনো আসে নাই, একটু পর আবার লিখো: otp\n\n» 👑 ARIYAN");
      const last = list[0];
      const mailRes = await axios.get(`https://api.guerrillamail.com/ajax.php?f=fetch_email&email_id=${last.mail_id}&sid_token=${data.sid_token}`, { timeout: 10000 });
      let text = (mailRes.data.mail_body || mailRes.data.mail_excerpt || "").replace(/<[^>]*>/g, " ");
      let otp = text.match(/\b\d{4,8}\b/);
      if (otp) return message.reply(`✅ তোমার OTP: ${otp[0]}\n\n» 👑 ARIYAN`);
      return message.reply("❌ OTP পাই নাই\n\n» 👑 ARIYAN");
    }
    const res = await axios.get(`https://www.1secmail.com/api/v1/?action=getMessages&login=${data.login}&domain=${data.domain}`, { timeout: 10000 });
    if (!res.data || res.data.length === 0) return message.reply("📩 OTP এখনো আসে নাই, একটু পর আবার লিখো: otp\n\n» 👑 ARIYAN");
    const msg = res.data[0];
    const full = await axios.get(`https://www.1secmail.com/api/v1/?action=readMessage&login=${data.login}&domain=${data.domain}&id=${msg.id}`, { timeout: 10000 });
    let text = (full.data.textBody || full.data.body || JSON.stringify(full.data)).replace(/<[^>]*>/g, " ");
    let otp = text.match(/\b\d{4,8}\b/);
    if (otp) return message.reply(`✅ তোমার OTP: ${otp[0]}\n\n» 👑 ARIYAN`);
    return message.reply("❌ OTP পাই নাই\n\n» 👑 ARIYAN");
  } catch (e) {
    return message.reply("❌ OTP আসে নাই, আবার লিখো: otp\n\n» 👑 ARIYAN");
  }
}

async function giveMail(userID, message) {
  if (!global.ariyanMail) global.ariyanMail = {};
  // 1. GuerrillaMail
  try {
    const res = await axios.get("https://api.guerrillamail.com/ajax.php?f=get_email_address&lang=en", { timeout: 8000 });
    const email = res.data.email_addr;
    if (email) {
      global.ariyanMail[userID] = { email, sid_token: res.data.sid_token, type: "guerrilla" };
      return message.reply(`📧 তোমার মেইল:\n${email}\n\nOTP আসলে লিখো: otp\n\n» 👑 ARIYAN`);
    }
  } catch (e) {}
  // 2. 1secmail
  try {
    const names = ["ariyan", "siro", "boss", "king", "megh", "toxic", "love", "haha", "fuwamofu", "yt"];
    const login = names[Math.floor(Math.random() * names.length)] + Math.random().toString(36).substring(2, 6);
    const domains = ["1secmail.com", "1secmail.org", "1secmail.net"];
    const domain = domains[Math.floor(Math.random() * domains.length)];
    const email = `${login}@${domain}`;
    global.ariyanMail[userID] = { email, login, domain, type: "1secmail" };
    return message.reply(`📧 তোমার মেইল:\n${email}\n\nOTP আসলে লিখো: otp\n\n» 👑 ARIYAN`);
  } catch (e) {
    return message.reply("❌ আবার চেষ্টা করো: mail\n\n» 👑 ARIYAN");
  }
}

module.exports = {
  config: {
    name: "mail",
    aliases: ["tempmail", "email", "otp"],
    version: "7.0",
    author: "ARIYAN",
    countDown: 2,
    role: 0, // 0 মানে যে কেউ চালাইতে পারবে, এডমিন লাগবে না
    description: "ARIYAN BOT - যে কেউ মেইল নিতে পারবে",
    category: "tools",
    guide: "mail - মেইল নিবা\notp - OTP দেখবা"
  },

  onStart: async function ({ event, args, message }) {
    const userID = event.senderID;
    if (event.body?.toLowerCase().includes("otp") || args[0] === "otp") return getOTP(userID, message);
    return giveMail(userID, message);
  },

  onChat: async function ({ event, message }) {
    if (!global.ariyanMail) global.ariyanMail = {};
    const body = event.body?.toLowerCase().trim();
    if (!body) return;
    // যে কেউ শুধু mail / otp লিখলেই হবে, প্রিফিক্স লাগবে না
    if (body === "mail" || body === "tempmail" || body === "email") {
      return giveMail(event.senderID, message);
    }
    if (body === "otp") {
      return getOTP(event.senderID, message);
    }
  }
};
