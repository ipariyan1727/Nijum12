jsconst axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "ss",
    version: "3.0",
    author: "Ariyan",
    countDown: 3,
    role: 0,
    shortDescription: "ss @mention",
    longDescription: "ss likhe mention dile tar name + profile auto",
    category: "fun",
    guide: { en: "{pn} @mention" }
  },

  onStart: async function ({ api, event }) {
    return api.sendMessage("SS চালু ✅\nলিখো: ss @mention", event.threadID);
  },

  onChat: async function ({ api, event }) {
    const body = (event.body || "").trim().toLowerCase();
    if (!body.startsWith("ss")) return;
    if (!event.mentions || Object.keys(event.mentions).length === 0) return;

    const mentionedUID = Object.keys(event.mentions)[0];

    // 👇 এইখানেই অটো - যাকে মেনশন দিবা তারটাই আসবে
    let name = event.mentions[mentionedUID];
    let avatarUrl = null;

    try {
      const info = await api.getUserInfo(mentionedUID);
      if (info && info[mentionedUID]) {
        name = info[mentionedUID].name; // অটো নাম
        avatarUrl = info[mentionedUID].thumbSrc; // অটো প্রোফাইল
      }
    } catch (e) {}

    const time = "2:00:00";

    const msg = `📞 ${name}\n⏱️ ${time}`;

    if (avatarUrl) {
      try {
        const cacheDir = path.join(__dirname, "cache");
        await fs.ensureDir(cacheDir);
        const cachePath = path.join(cacheDir, `ss_${mentionedUID}.jpg`);
        const res = await axios.get(avatarUrl, { responseType: "arraybuffer" });
        await fs.writeFile(cachePath, Buffer.from(res.data));
        return api.sendMessage(
          { body: msg, attachment: fs.createReadStream(cachePath) },
          event.threadID,
          () => fs.unlinkSync(cachePath)
        );
      } catch (e) {
        return api.sendMessage(msg, event.threadID);
      }
    }
    return api.sendMessage(msg, event.threadID);
  }
};
