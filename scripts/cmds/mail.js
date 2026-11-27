const axios = require("axios");

module.exports = {
  config: {
    name: "mail",
    aliases: ["tempmail", "email"],
    version: "1.0",
    author: "MahMUD",
    countDown: 5,
    role: 0,
    description: "Free Temp Mail + OTP - No Token",
    category: "tools",
    guide: "/mail\n/mail otp\n/mail new"
  },

  onStart: async function ({ event, args, message }) {
    if (!global.tempMail) global.tempMail = {};
    const userID = event.senderID;

    try {
      // নতুন মেইল বানানো
      if (args[0] === "new" || !global.tempMail[userID]) {
        const res = await axios.get("https://api.guerrillamail.com/ajax.php?f=get_email_address&lang=en");
        const email = res.data.email_addr;
        const sid_token = res.data.sid_token;

        global.tempMail[userID] = { email, sid_token };

        return message.reply(
          `📧 নতুন ফ্রি মেইল পেয়ে গেছো বস!\n\n✉️ মেইল: ${email}\n\nFacebook এ এই মেইলটা দাও,\nতারপর OTP দেখতে লিখো: /mail otp`
        );
      }

      // OTP দেখা
      if (args[0] === "otp") {
        const data = global.tempMail[userID];
        if (!data) return message.reply("আগে মেইল নাও: /mail");

        const res = await axios.get(`https://api.guerrillamail.com/ajax.php?f=get_email_list&offset=0&seq=0&sid_token=${data.sid_token}`);
        const list = res.data.list || [];

        if (list.length === 0) {
          return message.reply("এখনো OTP আসে নাই বস, ১০ সেকেন্ড পরে আবার লিখো: /mail otp");
        }

        // লাস্ট মেইলটা নেওয়া
        const last = list[0];
        const mailRes = await axios.get(`https://api.guerrillamail.com/ajax.php?f=fetch_email&email_id=${last.mail_id}&sid_token=${data.sid_token}`);
        let body = mailRes.data.mail_body || "";
        let text = body.replace(/<[^>]*>/g, " ");

        let otp = text.match(/\b\d{4,8}\b/);
        if (otp) {
          return message.reply(`Facebook OTP ${otp[0]}\n\nমেইল: ${data.email}`);
        } else {
          return message.reply(`মেইল আসছে বস, কিন্তু OTP খুঁজে পাই নাই।\n\nমেইলটা দেখো:\n${text.slice(0, 500)}`);
        }
      }

      // আগের মেইল দেখানো
      const data = global.tempMail[userID];
      return message.reply(
        `তোমার মেইল: ${data.email}\n\nনতুন মেইল লাগলে: /mail new\nOTP দেখতে: /mail otp`
      );

    } catch (e) {
      return message.reply(`সমস্যা হইছে বস: ${e.message}\nআবার লিখো: /mail new`);
    }
  }
};
