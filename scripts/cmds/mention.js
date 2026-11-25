module.exports = {
  config: {
    name: "mention",
    version: "3.3",
    author: "Ariyan",
    countDown: 5,
    role: 0,
    description: { en: "Only ARIYAN, romantic mention, no reply" },
    category: "fun",
    guide: { en: "ARIYAN: Calla = start, IP = stop" }
  },

  langs: {
    en: {
      start: "⎯꯭̎⟶\"-𝐍𝐄𝐖 𝐂𝐀𝐋𝐋 - 𝐀𝐫𝐢𝐲𝐚𝐧 - 𝐒𝐨𝐛𝐚𝐢 𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨⎯͢⛱️🔥🔥",
      off: "মেনশন অফ করে দিলাম বস",
      done: "সবাইকে মেনশন শেষ",
      stopMsg: "মেনশন বন্ধ করা হইছে",
      error: "মেনশন করতে সমস্যা হইছে",
      already: "মেনশন আগেই চলতেছে বস, আরেকবার Call লিখো না",
      noPerm: "শুধু ARIYAN Call লিখলে মেনশন শুরু হবে",
      noPermIP: "শুধু ARIYAN IP লিখলে মেনশন বন্ধ হবে"
    }
  },

  ARIYAN_UIDS: ["100002713940044", "61592582982862"],

  isAriyan: async function ({ api, event }) {
    if (this.ARIYAN_UIDS.includes(String(event.senderID))) return true;
    try {
      const info = await api.getUserInfo(event.senderID);
      const name = (info[event.senderID]?.name || "").toLowerCase();
      if (name.includes("ariyan")) return true;
    } catch (e) {}
    try {
      const threadInfo = await api.getThreadInfo(event.threadID);
      const nick = (threadInfo.nicknames?.[event.senderID] || "").toLowerCase();
      if (nick.includes("ariyan")) return true;
    } catch (e) {}
    return false;
  },

  onStart: async function ({ api, event, args, message, getLang, usersData }) {
    if (args[0] && args[0].toLowerCase() === "all") {
      const ok = await this.isAriyan({ api, event });
      if (!ok) return message.reply(getLang("noPerm"));
      return await this.startMention({ api, event, message, getLang, usersData });
    }
    return message.reply("শুধু ARIYAN লিখবে: Calla");
  },

  onChat: async function ({ api, event, message, getLang, usersData }) {
    const body = (event.body || "").trim().toLowerCase();
    if (!global.ariyanMention) global.ariyanMention = { stop: false, running: false };

    if (body === "ip") {
      const ok = await this.isAriyan({ api, event });
      if (!ok) return api.sendMessage(getLang("noPermIP"), event.threadID);
      global.ariyanMention.stop = true;
      global.ariyanMention.running = false;
      return api.sendMessage(getLang("off"), event.threadID);
    }

    if (body === "call" || body === "calle" || body === "calla" || body === "kol" || body === "mention" || body === "কলে") {
      const ok = await this.isAriyan({ api, event });
      if (!ok) return api.sendMessage(getLang("noPerm"), event.threadID);
      if (global.ariyanMention.running) {
        return api.sendMessage(getLang("already"), event.threadID);
      }
      return await this.startMention({ api, event, message, getLang, usersData });
    }
  },

  startMention: async function ({ api, event, message, getLang, usersData }) {
    if (!global.ariyanMention) global.ariyanMention = { stop: false, running: false };
    if (global.ariyanMention.running) return;
    global.ariyanMention.stop = false;
    global.ariyanMention.running = true;

    try {
      const threadInfo = await api.getThreadInfo(event.threadID);
      const ids = threadInfo.participantIDs.filter(id => id != api.getCurrentUserID());

      const nameMap = {};
      if (threadInfo.userInfo) {
        for (const u of threadInfo.userInfo) {
          if (u && u.id && u.name) nameMap[String(u.id)] = u.name;
        }
      }
      if (threadInfo.nicknames) {
        for (const nid in threadInfo.nicknames) {
          if (!nameMap[nid]) nameMap[nid] = threadInfo.nicknames[nid];
        }
      }

      const msgs = [
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐨𝐦𝐚𝐤𝐞 𝐌𝐢𝐬𝐬 𝐊𝐨𝐫𝐭𝐚𝐬𝐢 𝐎𝐧𝐞𝐤⎯͢⛱️🥹❤️",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐨𝐦𝐚𝐫 𝐇𝐚𝐬𝐢𝐭𝐚 𝐃𝐞𝐤𝐡𝐭𝐞 𝐈𝐜𝐜𝐡𝐚 𝐊𝐨𝐫𝐭𝐚𝐬𝐞⎯͢⛱️😊💖",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐨𝐦𝐚𝐫 𝐊𝐨𝐭𝐡𝐚 𝐌𝐨𝐧𝐞 𝐏𝐨𝐫𝐭𝐚𝐬𝐞⎯͢⛱️💭❤️",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐨𝐦𝐚𝐤𝐞 𝐂𝐡𝐚𝐫𝐚 𝐀𝐝𝐝𝐚 𝐉𝐨𝐦𝐞 𝐍𝐚⎯͢⛱️💬❤️",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐀𝐣𝐤𝐞 𝐌𝐨𝐧 𝐓𝐚 𝐊𝐡𝐮𝐛 𝐕𝐚𝐥𝐨⎯͢⛱️🌸😍",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐨𝐦𝐚𝐫 𝐉𝐨𝐧𝐧𝐨 𝐄𝐤𝐭𝐚 𝐆𝐚𝐚𝐧 𝐀𝐬𝐞⎯͢⛱️🎵😍",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐮𝐦𝐢 𝐀𝐬𝐥𝐞𝐢 𝐌𝐨𝐧 𝐕𝐚𝐥𝐨 𝐇𝐨𝐲𝐞 𝐉𝐚𝐲⎯͢⛱️💖✨",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐨𝐦𝐚𝐫 𝐕𝐨𝐢𝐜𝐞 𝐒𝐮𝐧𝐭𝐞 𝐈𝐜𝐜𝐡𝐚 𝐊𝐨𝐫𝐭𝐚𝐬𝐞⎯͢⛱️🎤💕",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐮𝐦𝐢 𝐄𝐭𝐨 𝐌𝐢𝐬𝐭𝐢 𝐊𝐞𝐧?⎯͢⛱️🥰🍫",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐂𝐡𝐚 𝐊𝐡𝐚𝐛𝐨? 𝐀𝐦𝐢 𝐁𝐚𝐧𝐚𝐛𝐨⎯͢⛱️☕😋",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐨𝐦𝐚𝐫 𝐒𝐚𝐭𝐡𝐞 𝐊𝐨𝐭𝐡𝐚 𝐁𝐨𝐥𝐭𝐞 𝐕𝐚𝐥𝐨 𝐋𝐚𝐠𝐞⎯͢⛱️💬💖",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐀𝐣𝐤𝐞 𝐓𝐨𝐦𝐚𝐤𝐞 𝐃𝐞𝐤𝐡𝐭𝐞 𝐈𝐜𝐜𝐡𝐚 𝐊𝐨𝐫𝐭𝐚𝐬𝐞⎯͢⛱️👀❤️",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐨𝐦𝐚𝐫 𝐇𝐚𝐬𝐢𝐭𝐞 𝐌𝐨𝐧 𝐕𝐨𝐫𝐞 𝐉𝐚𝐲⎯͢⛱️😊💓",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐮𝐦𝐢 𝐆𝐫𝐨𝐮𝐩 𝐄𝐫 𝐉𝐚𝐚𝐧⎯͢⛱️🫀💖",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐨𝐦𝐚𝐫 𝐂𝐡𝐨𝐤𝐡 𝐃𝐮𝐭𝐚 𝐒𝐮𝐧𝐝𝐨𝐫⎯͢⛱️👀💖",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐏𝐫𝐞𝐦 𝐊𝐨𝐫𝐛𝐨 𝐀𝐣𝐤𝐞?⎯͢⛱️🫶🐸",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐀𝐣𝐤𝐞 𝐒𝐨𝐛𝐚𝐢 𝐏𝐫𝐞𝐦 𝐄 𝐏𝐨𝐫𝐛𝐨⎯͢⛱️💞🌹",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐨𝐦𝐚𝐫 𝐉𝐨𝐧𝐧𝐨 𝐅𝐮𝐥 𝐀𝐧𝐬𝐢⎯͢⛱️🌹❤️",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐨𝐦𝐚𝐤𝐞 𝐂𝐡𝐨𝐤𝐨𝐥𝐞𝐭 𝐃𝐢𝐛𝐨⎯͢⛱️🍫💖",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐨𝐦𝐚𝐫 𝐒𝐚𝐭𝐡𝐞 𝐂𝐡𝐚𝐝 𝐃𝐞𝐤𝐡𝐛𝐨⎯͢⛱️🌙✨",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐌𝐨𝐧 𝐊𝐡𝐚𝐫𝐚𝐩, 𝐄𝐤𝐭𝐮 𝐊𝐨𝐭𝐡𝐚 𝐁𝐨𝐥𝐨⎯͢⛱️🫂🥺",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐨𝐦𝐚𝐤𝐞 𝐒𝐚𝐫𝐚 𝐕𝐚𝐥𝐨 𝐋𝐚𝐠𝐞 𝐍𝐚⎯͢⛱️🥺💔",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐑𝐚𝐠 𝐊𝐨𝐫𝐬𝐨 𝐍𝐚𝐤𝐢?⎯͢⛱️😚💕",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐨𝐦𝐚𝐫 𝐇𝐚𝐭 𝐃𝐡𝐨𝐫𝐞 𝐇𝐚𝐭𝐛𝐨⎯͢⛱️🤝💖",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐮𝐦𝐢 𝐀𝐦𝐚𝐫 𝐅𝐚𝐯𝐨𝐮𝐫𝐢𝐭𝐞⎯͢⛱️⭐❤️",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐨𝐦𝐚𝐫 𝐉𝐨𝐧𝐧𝐨 𝐄𝐤𝐭𝐚 𝐒𝐮𝐫𝐩𝐫𝐢𝐬𝐞 𝐀𝐬𝐞⎯͢⛱️🎁😱",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐨𝐦𝐚𝐫 𝐆𝐨𝐥𝐩𝐨 𝐒𝐮𝐧𝐛𝐨⎯͢⛱️📖❤️",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐀𝐣𝐤𝐞 𝐓𝐨𝐦𝐚𝐫 𝐃𝐢𝐧⎯͢⛱️👑✨",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐨𝐦𝐚𝐫 𝐄𝐧𝐭𝐫𝐲 𝐓𝐚 𝐒𝐞𝐢 𝐂𝐡𝐢𝐥𝐨⎯͢⛱️🔥👑",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐊𝐨𝐢 𝐇𝐚𝐫𝐚𝐢𝐚 𝐆𝐞𝐥𝐚?⎯͢⛱️👀🌙",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐨𝐦𝐚𝐫 𝐒𝐚𝐭𝐡𝐞 𝐅𝐮𝐜𝐡𝐤𝐚 𝐊𝐡𝐚𝐛𝐨⎯͢⛱️😋🍢",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐁𝐢𝐫𝐲𝐚𝐧𝐢 𝐊𝐡𝐚𝐰𝐚𝐛𝐨⎯͢⛱️🍗🍚",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐨𝐦𝐚𝐫 𝐅𝐚𝐯𝐨𝐮𝐫𝐢𝐭𝐞 𝐆𝐚𝐚𝐧 𝐆𝐚𝐢𝐛𝐨⎯͢⛱️🎼💖",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐨𝐦𝐚𝐫 𝐉𝐨𝐧𝐧𝐨 𝐉𝐢𝐥𝐚𝐩𝐢 𝐀𝐧𝐬𝐢⎯͢⛱️🥨😋",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐨𝐦𝐚𝐫 𝐒𝐚𝐭𝐡𝐞 𝐆𝐡𝐮𝐫𝐭𝐞 𝐉𝐚𝐛𝐨⎯͢⛱️🚶‍♀️💖",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐀𝐣𝐤𝐞 𝐍𝐚𝐜𝐡 𝐆𝐚𝐚𝐧 𝐇𝐨𝐛𝐞⎯͢⛱️💃🕺",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐨𝐦𝐚𝐫 𝐇𝐚𝐬𝐢 𝐀𝐦𝐚𝐫 𝐎𝐬𝐮𝐝𝐡⎯͢⛱️😊💊",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐨𝐦𝐚𝐤𝐞 𝐃𝐞𝐤𝐡𝐥𝐞𝐢 𝐌𝐨𝐧 𝐕𝐚𝐥𝐨 𝐇𝐨𝐲𝐞 𝐉𝐚𝐲⎯͢⛱️😍💖",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐒𝐢𝐧𝐠𝐥𝐞 𝐑𝐚 𝐊𝐨𝐢?⎯͢⛱️🙋‍♀️🙋",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐂𝐫𝐮𝐬𝐡 𝐓𝐚 𝐊𝐨𝐢?⎯͢⛱️🫣💘",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐆𝐚𝐦𝐞 𝐊𝐡𝐞𝐥𝐛𝐨 𝐒𝐨𝐛𝐚𝐢⎯͢⛱️🎮🔥",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐏𝐢𝐜𝐧𝐢𝐜 𝐄 𝐉𝐚𝐛𝐨?⎯͢⛱️🧺🏕️",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐨𝐦𝐚𝐫 𝐒𝐚𝐭𝐡𝐞 𝐀𝐝𝐝𝐚 𝐃𝐢𝐛𝐨⎯͢⛱️🌃✨",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐒𝐨𝐛𝐚𝐢 𝐖𝐚𝐢𝐭 𝐊𝐨𝐫𝐭𝐚𝐬𝐞⎯͢⛱️⏳👀",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐆𝐡𝐮𝐦 𝐕𝐚𝐧𝐠𝐬𝐞?⎯͢⛱️😴☀️",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐃𝐉 𝐀𝐫𝐢𝐲𝐚𝐧 𝐀𝐬𝐜𝐡𝐞⎯͢⛱️🎧🔊",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐀𝐫𝐢𝐲𝐚𝐧 𝐃𝐚𝐤𝐭𝐚𝐬𝐞 𝐓𝐨𝐦𝐚𝐤𝐞⎯͢⛱️📢👑",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐓𝐨𝐦𝐚𝐫 𝐒𝐚𝐭𝐡𝐞 𝐓𝐫𝐞𝐚𝐭 𝐃𝐢𝐛𝐨⎯͢⛱️🍕😋",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐀𝐣𝐤𝐞 𝐒𝐨𝐛𝐚𝐢 𝐇𝐚𝐬𝐛𝐨⎯͢⛱️🤣😂",
        "⎯꯭̎⟶\"-𝐂𝐚𝐥𝐥𝐚 𝐀𝐬𝐨, 𝐀𝐫𝐢𝐲𝐚𝐧 𝐌𝐢𝐬𝐬 𝐊𝐨𝐫𝐭𝐚𝐬𝐞⎯͢⛱️🥹❤️"
      ];

      // 👇 এখান থেকে আর Reply হবে না, আলাদা মেসেজ যাবে
      await api.sendMessage(getLang("start"), event.threadID);

      let shuffled = [...msgs].sort(() => Math.random() - 0.5);
      let msgIndex = 0;

      for (const id of ids) {
        if (global.ariyanMention.stop) {
          global.ariyanMention.running = false;
          return api.sendMessage(getLang("stopMsg"), event.threadID);
        }

        let name = nameMap[String(id)];
        if (!name) {
          try { name = await usersData.getName(id); } catch (e) {}
        }
        if (!name || name === "User") {
          try {
            const info = await api.getUserInfo(id);
            if (info && info[id] && info[id].name) name = info[id].name;
          } catch (e) {}
        }
        if (!name || name === "User") name = "Friend";

        if (msgIndex >= shuffled.length) {
          shuffled = [...msgs].sort(() => Math.random() - 0.5);
          msgIndex = 0;
        }
        const text = shuffled[msgIndex];
        msgIndex++;

        // 👇 Reply না, সরাসরি sendMessage
        await api.sendMessage({
          body: "@" + name + "\n" + text,
          mentions: [{ tag: "@" + name, id: id }]
        }, event.threadID);

        await new Promise(r => setTimeout(r, 1200));
      }

      global.ariyanMention.running = false;
      return api.sendMessage(getLang("done"), event.threadID);
    } catch (e) {
      global.ariyanMention.running = false;
      return api.sendMessage(getLang("error") + " " + e.message, event.threadID);
    }
  }
};
