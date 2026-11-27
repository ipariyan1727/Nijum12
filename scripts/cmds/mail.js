const axios = require("axios");

async function getOTP(userID, message) {
  const data = global.fuwaMail?.[userID];
  if (!data) return message.reply("আগে মেইল নাও: /mail");
  try {
    const res = await axios.get(`https://api.guerrillamail.com/ajax.php?f=get_email_list&offset=0&seq=0&sid_token=${data.sid_token}`);
    const list = res.data.list || [];
    if (list.length === 0) return message.reply("OTP আসে নাই, আবার লিখো: otp");
    const last = list[0];
    const mailRes = await axios.get(`https://api.guerrillamail.com/ajax.php?f=fetch_email&email_id=${last.mail_id}&sid_token=${data.sid_token}`);
    let text = (mailRes.data.mail_body || "").replace(/<[^>]*>/g, " ");
    let otp = text.match(/\b\d{4,8}\b/);
    if (otp) return message.reply(otp[0]); // শুধু OTP
    return message.reply("OTP পাই নাই");
  } catch (e) {
    return message.reply("সমস্যা হইছে");
  }
}

module.exports = {
  config: {
    name: "mail",
    aliases: ["tempmail", "email", "otp"],
    version: "5.0",
    author: "MahMUD",
    countDown: 3,
    role: 0,
    description: "Sudhu Mail Dibe",
    category: "tools",
    guide: "/mail\notp"
  },

  onStart: async function ({ event, args, message }) {
    if (!global.fuwaMail) global.fuwaMail = {};
    const userID = event.senderID;
    if (event.body?.toLowerCase().includes("otp") || args[0] === "otp") {
      return getOTP(userID, message);
    }
    try {
      const init = await axios.get("https://api.guerrillamail.com/ajax.php?f=get_email_address&lang=en");
      const sid_token = init.data.sid_token;
      const names = ["siro", "ariyan", "haha", "fuwamofu", "megh", "toxic", "boss", "king", "love", "yt"];
      const randomName = names[Math.floor(Math.random() * names.length)];
      const randomWord = Math.random().toString(36).substring(2, 6);
      const email_user = randomName + randomWord;
      const setRes = await axios.get(`https://api.guerrillamail.com/ajax.php?f=set_email_user&email_user=${email_user}&sid_token=${sid_token}&lang=en&domain=fuwamofu.com`);
      let email = setRes.data.email_addr || `${email_user}@fuwamofu.com`;
      if (!email.includes("fuwamofu.com")) email = `${email_user}@fuwamofu.com`;
      global.fuwaMail[userID] = { email, sid_token };
      return message.reply(email); // শুধু মেইল, আর কিছু না
    } catch (e) {
      return message.reply("সমস্যা হইছে");
    }
  },

  onChat: async function ({ event, message }) {
    if (!global.fuwaMail) global.fuwaMail = {};
    if (event.body?.toLowerCase().trim() === "otp") {
      return getOTP(event.senderID, message);
    }
  }
};
