const fs = require("fs-extra");
const path = require("path");

const DATA_FILE = path.join(__dirname, "autofeel.json");

// মেসেজ বুঝে রিয়েক্ট
const feelMap = [
  { words: ["haha", "lol", "funny", "moja", "মজা", "হাসি", "😂", "🤣"], reactions: ["😂", "🤣", "😆", "😁"] },
  { words: ["love", "valobashi", "ভালোবাসি", "ভালো", "❤️", "💖", "miss", "মিস"], reactions: ["❤️", "🥰", "😍", "💖", "🫶"] },
  { words: ["sad", "kosto", "কষ্ট", "মন খারাপ", "😢", "😭", "kanna", "কান্না", "eka", "একা"], reactions: ["😢", "😭", "🥺", "🫂", "❤️‍🩹"] },
  { words: ["rag", "রাগ", "😡", "angry", "beyadop", "বেয়াদব", "faltu", "ফালতু"], reactions: ["😡", "😤", "🙄", "😏"] },
  { words: ["wow", "omg", "ওয়াও", "অবাক", "😮", "😱", "seriously", "সত্যি"], reactions: ["😮", "😱", "🤯", "😳"] },
  { words: ["good", "nice", "sundor", "সুন্দর", "best", "অসাধারণ", "🔥", "wow"], reactions: ["🔥", "👏", "😍", "🤩", "💯"] },
  { words: ["hi", "hello", "হাই", "হ্যালো", "assalam", "আসসালাম", "kmn", "কেমন"], reactions: ["👋", "😊", "🤗", "🙌"] },
  { words: ["bye", "বিদায়", "ghum", "ঘুম", "good night", "শুভ রাত্রি"], reactions: ["👋", "😴", "🌙", "💤"] },
  { words: ["khabar", "খাবার", "kha", "খাই", "pizza", "পিজা", "biriyani", "বিরিয়ানি"], reactions: ["😋", "🤤", "🍕", "🍔"] },
  { words: ["game", "গেম", "free fire", "pubg", "khel", "খেল"], reactions: ["🎮", "🔥", "🏆", "🎯"] }
];

const randomReactions = ["❤️","😂","😮","😍","🥰","🤣","😊","😎","🤩","😭","🥺","🔥","✨","💯","🎉","👏","🙌","💖","🫶","👀"];

function loadData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeJsonSync(DATA_FILE, { enabled: false, lastReaction: null }, { spaces: 2 });
    }
    return fs.readJsonSync(DATA_FILE);
  } catch {
    return { enabled: false, lastReaction: null };
  }
}

function saveData(data) {
  fs.writeJsonSync(DATA_FILE, data, { spaces: 2 });
}

function getFeelReaction(text, lastReaction) {
  const msg = text.toLowerCase();
  for (const item of feelMap) {
    if (item.words.some(w => msg.includes(w))) {
      const available = item.reactions.filter(e => e !== lastReaction);
      return available[Math.floor(Math.random() * available.length)];
    }
  }
  const available = randomReactions.filter(e => e !== lastReaction);
  return available[Math.floor(Math.random() * available.length)];
}

module.exports = {
  config: {
    name: "autofeel",
    aliases: ["feel", "af"],
    version: "1.0.0",
    author: "ARIYAN",
    countDown: 1,
    role: 0,
    description: "Auto React by feeling / message meaning",
    category: "utility",
    usages: "autofeel on/off"
  },

  onStart: async function ({ api, event, args }) {
    const data = loadData();
    const command = (args[0] || "").toLowerCase();

    if (command === "on") {
      data.enabled = true;
      saveData(data);
      return api.sendMessage(
        "╭──────────────╮\n" +
        " 💓 AUTO FEEL\n" +
        "╰──────────────╯\n\n" +
        "👑 Author: ARIYAN\n" +
        "✅ Auto Feel চালু হয়েছে!\n" +
        "🧠 এখন মেসেজ বুঝে রিয়েক্ট দিবে।\n" +
        "😂 হাসি = 😂 | 😢 কষ্ট = 😢\n" +
        "❤️ ভালোবাসা = ❤️",
        event.threadID
      );
    }

    if (command === "off") {
      data.enabled = false;
      saveData(data);
      return api.sendMessage("❌ Auto Feel বন্ধ হয়েছে!\n\n👑 Author: ARIYAN", event.threadID);
    }

    return api.sendMessage(
      "╭──────────────╮\n" +
      " 💓 AUTO FEEL\n" +
      "╰──────────────╯\n\n" +
      `📌 Status: ${data.enabled ? "✅ ON" : "❌ OFF"}\n` +
      "🧠 Smart React System\n" +
      "👑 Author: ARIYAN\n\n" +
      "⚙️ Commands:\n" +
      "• autofeel on\n" +
      "• autofeel off",
      event.threadID
    );
  },

  onChat: async function ({ api, event }) {
    const data = loadData();
    if (!data.enabled) return;
    if (event.senderID === api.getCurrentUserID()) return;
    if (!event.body) return;

    const reaction = getFeelReaction(event.body, data.lastReaction);

    try {
      await new Promise((resolve, reject) => {
        api.setMessageReaction(reaction, event.messageID, err => {
          if (err) reject(err);
          else resolve();
        }, true);
      });
      data.lastReaction = reaction;
      saveData(data);
      console.log(`[ARIYAN AUTO FEEL] ${reaction} | ${event.body}`);
    } catch (e) {
      console.log(`[ARIYAN AUTO FEEL] failed`);
    }
  }
};
