const axios = require("axios");

async function getOTP(userID, message) {
  const data = global.fuwaMail?.[userID];
  if (!data) return message.reply("আগে মেইল নাও");
  try {
    // GuerrillaMail OTP
    if (data.type === "guerrilla") {
      const res = await axios.get(`https://api.guerrillamail.com/ajax.php?f=get_email_list&offset=0&seq=0&sid_token=${data.sid_token}`);
      const list = res.data.list || [];
      if (list.length === 0) return message.reply("OTP আসে নাই");
      const last = list[0];
      const mailRes = await axios.get(`https://api.guerrillamail.com/ajax.php?f=fetch_email&email_id=${last.mail_id}&sid_token=${data.sid_token}`);
      let text = (mailRes.data.mail_body || "").replace(/<[^>]*>/g, " ");
      let otp = text.match(/\b\d{4,8}\b/);
      if (otp) return message.reply(otp[0]);
      return message.reply("OTP পাই নাই");
    }
    // 1secmail OTP
    const res = await axios.get(`https://www.1secmail.com/api/v1/?action=getMessages&login=${data.login}&domain=${data.domain}`);
    if (!res.data || res.data.length === 0) return message.reply("OTP আসে নাই");
    const msg = res.data[0];
    const full = await axios.get(`https://www.1secmail.com/api/v1/?action=readMessage&login=${data.login}&domain=${data.domain}&id=${msg.id}`);
    let text = (full.data.textBody || full.data.body || JSON.stringify(full.data)).replace(/<[^>]*>/g, " ");
    let otp = text.match(/\b\d{4,8}\b/);
    if (otp) return message.reply(otp[0]);
    return message.reply("OTP পাই নাই");
  } catch (e) {
    return message.reply("OTP আসে নাই");
  }
}

module.exports = {
  config: {
    name: "mail",
    aliases: ["tempmail", "email", "otp"],
    version: "6.0",
    author: "MahMUD",
    countDown: 3,
    role: 0,
    description: "Sudhu Mail Dibe - Fixed",
    category: "tools",
    guide: "/mail\notp"
  },

  onStart: async function ({ event, args, message }) {
    if (!global.fuwaMail) global.fuwaMail = {};
    const userID = event.senderID;
    if (event.body?.toLowerCase().includes("otp") || args[0] === "otp") {
      return getOTP(userID, message);
    }

    // 1. চেষ্টা: GuerrillaMail - সবচেয়ে ভালো
    try {
      const res = await axios.get("https://api.guerrillamail.com/ajax.php?f=get_email_address&lang=en", { timeout: 8000 });
      const email = res.data.email_addr;
      if (email) {
        global.fuwaMail[userID] = { email, sid_token: res.data.sid_token, type: "guerrilla" };
        return message.reply(email); // শুধু মেইল
      }
    } catch (e) {}

    // 2. চেষ্টা: 1secmail - যদি Guerrilla না চলে
    try {
      const names = ["siro", "ariyan", "haha", "fuwamofu", "megh", "toxic", "boss", "king", "love", "yt"];
      const randomName = names[Math.floor(Math.random() * names.length)];
      const randomWord = Math.random().toString(36).substring(2, 6);
      const login = randomName + randomWord; // sirohaha এর মতো
      const domain = "1secmail.com";
      const email = `${login}@${domain}`;
      global.fuwaMail[userID] = { email, login, domain, type: "1secmail" };
      return message.reply(email); // শুধু মেইল
    } catch (e) {
      return message.reply("আবার চেষ্টা করো");
    }
  },

  onChat: async function ({ event, message }) {
    if (!global.fuwaMail) global.fuwaMail = {};
    if (event.body?.toLowerCase().trim() === "otp") {
      return getOTP(event.senderID, message);
    }
  }
};
