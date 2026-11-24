const fs = require("fs-extra");
const path = require("path");

const DATA_FILE = path.join(__dirname, "autoreact.json");

const reactions = [
  "👍","👎","❤️","😂","😆","😮","😢","😡","😍","🥰",
  "😘","🤣","😊","😉","😎","🤩","😭","😱","😔","🥺",
  "😤","🤗","🤭","🤫","🤪","😜","😝","😋","😁","😄",
  "😃","😀","🙄","😏","😴","🤤","😅","🤯","😳","🥵",
  "🥶","🤢","🤮","🤧","😷","🤒","🤕","😈","👿","🤡",
  "💀","👻","🤖","👽","👏","🙌","👌","✌️","🤞","🤟",
  "🤘","💪","🙏","🫶","💖","💗","💓","💕","💞","💘",
  "💝","💯","🔥","✨","⭐","🌟","💫","⚡","💥","🎉",
  "🎊","🎁","🎈","💎","🚀","👀","🫡","🤌","💋","🐶",
  "🐱","🐭","🐹","🐰","🦊","🐻","🐼","🐨","🐯","🦁",
  "🐮","🐷","🐸","🙈","🙉","🙊","🦄","🦋","🐝","🌸",
  "🌹","🌺","🌻","🌷","🍀","🌈","☀️","🌙","🌊","🍎",
  "🍉","🍓","🍒","🍕","🍔","🍟","🍩","🍪","🎂","⚽",
  "🏀","🏆","🎮","🎯","🎵","🎶","🎤","📸","💰"
];

function loadData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeJsonSync(DATA_FILE, {
        enabled: false,
        lastReaction: null
      }, { spaces: 2 });
    }

    return fs.readJsonSync(DATA_FILE);
  } catch {
    return {
      enabled: false,
      lastReaction: null
    };
  }
}

function saveData(data) {
  fs.writeJsonSync(DATA_FILE, data, { spaces: 2 });
}

function getNewReaction(lastReaction) {
  const available = reactions.filter(
    emoji => emoji !== lastReaction
  );

  return available[
    Math.floor(Math.random() * available.length)
  ];
}

module.exports = {
  config: {
    name: "autoreact",
    aliases: ["ar", "react"],
    version: "10.0.0",
    author: "ARIYAN",
    countDown: 1,
    role: 0,
    description: "Auto React with changing emoji",
    category: "utility",
    usages: "autoreact on/off"
  },

  onStart: async function ({ api, event, args }) {
    const data = loadData();
    const command = (args[0] || "").toLowerCase();

    if (command === "on") {
      data.enabled = true;
      data.lastReaction = null;
      saveData(data);

      return api.sendMessage(
        "╭──────────────╮\n" +
        "   🤖 AUTO REACT\n" +
        "╰──────────────╯\n\n" +
        "👑 Author: ARIYAN\n" +
        "✅ Auto React চালু হয়েছে!\n" +
        "🔄 প্রতিটি মেসেজে Emoji পরিবর্তন হবে।",
        event.threadID
      );
    }

    if (command === "off") {
      data.enabled = false;
      saveData(data);

      return api.sendMessage(
        "❌ Auto React বন্ধ হয়েছে!\n\n" +
        "👑 Author: ARIYAN",
        event.threadID
      );
    }

    return api.sendMessage(
      "╭──────────────╮\n" +
      "   🤖 AUTO REACT\n" +
      "╰──────────────╯\n\n" +
      `📌 Status: ${data.enabled ? "✅ ON" : "❌ OFF"}\n` +
      `🎭 Emoji: ${reactions.length}+\n` +
      "👑 Author: ARIYAN\n\n" +
      "⚙️ Commands:\n" +
      "• autoreact on\n" +
      "• autoreact off",
      event.threadID
    );
  },

  onChat: async function ({ api, event }) {
    const data = loadData();

    if (!data.enabled) return;

    if (event.senderID === api.getCurrentUserID()) {
      return;
    }

    const reaction = getNewReaction(data.lastReaction);

    try {
      await new Promise((resolve, reject) => {
        api.setMessageReaction(
          reaction,
          event.messageID,
          error => {
            if (error) reject(error);
            else resolve();
          },
          true
        );
      });

      data.lastReaction = reaction;
      saveData(data);

      console.log(
        `[ARIYAN AUTO REACT] ${reaction}`
      );

    } catch (error) {
      console.log(
        `[ARIYAN AUTO REACT] ${reaction} failed`
      );
    }
  }
};
