module.exports = {
  config: {
    name: "number",
    aliases: ["num", "numbar", "nambar", "নাম্বার", "নম্বর"],
    version: "14.0",
    author: "ARIYAN",
    countDown: 1,
    role: 0, // 0 মানে সবাই পারবে, এডমিন লাগবে না
    description: "ARIYAN - সবাই লিখলে সবাই পাবে",
    category: "tools",
    guide: "number / নাম্বার"
  },

  onStart: async function ({ event, message }) {
    return giveNew(event.senderID, message);
  },

  onChat: async function ({ event, message }) {
    const raw = event.body?.trim();
    if (!raw) return;
    const body = raw.toLowerCase();

    // সবাই, সব ভাষায় লিখলেই হবে
    const allWords = [
      "number", "numbar", "nambar", "namber", "numbor", "nombor", "num", "new",
      "নাম্বার", "নম্বর", "নাম্বার দাও", "নম্বর দাও", "নাম্বার লাগবে", "নতুন নাম্বার", "নতুন নম্বর", "নাম্বার চাই"
    ];

    if (allWords.includes(raw) || allWords.includes(body) || body.startsWith("num") || body.startsWith("namb") || body.startsWith("nomb") || body.startsWith("নাম্ব") || body.startsWith("নম্ব") || body.startsWith("নতুন")) {
      return giveNew(event.senderID, message);
    }

    if (body === "notp" || body === "otp" || raw === "ওটিপি") {
      const myNum = global.ariyanLast?.[event.senderID];
      if (!myNum) return message.reply("❌ আগে নাম্বার নাও! লিখো: নাম্বার\n\n» 👑 ARIYAN");
      return message.reply(`📩 তোমার নাম্বার: ${myNum}\n\n» 👑 ARIYAN`);
    }
  }
};

async function giveNew(userID, message) {
  if (!global.ariyanNumCount) global.ariyanNumCount = 0;
  if (!global.ariyanLast) global.ariyanLast = {};
  if (!global.ariyanUsed) global.ariyanUsed = new Set();

  let number;
  do {
    const area = ["202","212","917","646","786","305","310","404","469","512"][Math.floor(Math.random()*10)];
    const mid = Math.floor(200 + Math.random()*800);
    const last = Math.floor(1000 + Math.random()*9000);
    number = `+1${area}${mid}${last}`;
  } while (global.ariyanUsed.has(number));

  global.ariyanUsed.add(number);
  global.ariyanNumCount++;
  global.ariyanLast[userID] = number; // প্রত্যেকের আলাদা আলাদা সেভ থাকে

  return message.reply(`📱 তোমার নতুন নাম্বার (${global.ariyanNumCount} নাম্বার):\n${number}\n\n✅ সবাই লিখলে সবাই পাবে!\nযতবার লিখবা, ততবার নতুন পাবা!\n\n» 👑 ARIYAN`);
}
