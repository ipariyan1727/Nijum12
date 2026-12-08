module.exports = {
  config: {
    name: "number",
    aliases: ["num"],
    version: "9.0",
    author: "ARIYAN",
    countDown: 1,
    role: 0,
    description: "ARIYAN - Test Number",
    category: "tools",
    guide: "number"
  },

  onStart: async function ({ event, message }) {
    const userID = event.senderID;
    if (!global.ariyanNumCount) global.ariyanNumCount = 0;
    global.ariyanNumCount++;

    // অটো আনলিমিটেড - প্রতিবার নতুন
    const area = ["202","212","917","646","786"][Math.floor(Math.random()*5)];
    const mid = Math.floor(200 + Math.random()*800);
    const last = Math.floor(1000 + Math.random()*9000);
    const number = `+1${area}${mid}${last}`;

    return message.reply(`📱 তোমার নাম্বার (${global.ariyanNumCount} নাম্বার):\n${number}\n\nOTP আসলে লিখো: notp\n\n» 👑 ARIYAN`);
  },

  onChat: async function ({ event, message }) {
    const body = event.body?.toLowerCase().trim();
    if (body === "number" || body === "num") {
      if (!global.ariyanNumCount) global.ariyanNumCount = 0;
      global.ariyanNumCount++;
      const area = ["202","212","917","646","786"][Math.floor(Math.random()*5)];
      const mid = Math.floor(200 + Math.random()*800);
      const last = Math.floor(1000 + Math.random()*9000);
      const number = `+1${area}${mid}${last}`;
      return message.reply(`📱 তোমার নাম্বার (${global.ariyanNumCount} নাম্বার):\n${number}\n\nOTP আসলে লিখো: notp\n\n» 👑 ARIYAN`);
    }
    if (body === "notp") {
      return message.reply("📩 OTP চেক করতেছি বস... একটু পর আবার লিখো: notp\n\n» 👑 ARIYAN");
    }
  }
};
