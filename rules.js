const moment = require("moment-timezone");

module.exports = {
  config: {
    name: "rules",
    version: "5.2.0",
    author: "ARIYAN",
    role: 0,
    countDown: 10,
    shortDescription: { en: "Group rules" },
    longDescription: { en: "Show group rules" },
    category: "info",
    guide: { en: "{pn}" }
  },

  onStart: async function ({ message, event, threadsData }) {
    let groupName = "Unknown Group";
    try {
      const threadData = await threadsData.get(event.threadID);
      if (threadData && threadData.threadName) {
        groupName = threadData.threadName;
      }
    } catch {}

    const now = moment().tz("Asia/Dhaka");
    const time = now.format("h:mm A");
    const date = now.format("DD MMMM YYYY");

    const images = ["https://files.catbox.moe/wrxffj.mp4"];
    const image = images[Math.floor(Math.random() * images.length)];

    return message.reply({
      body:
`╭━━━〔 🖤 𝐆𝐑𝐎𝐔𝐏 𝐑𝐔𝐋𝐄𝐒 🖤 〕━━━╮

🏡 𝐆𝐑𝐎𝐔𝐏 : ${groupName}
👑 𝐀𝐃𝐌𝐈𝐍 : 𝐈𝐏 𝐀𝐑𝐈𝐘𝐀𝐍 ✨
✨━━━━━━━━━━━━━━━━━✨

🤝 𝟭. সবাই সবার সাথে ভালো ব্যবহার করবেন। 💖
🚫 𝟮. গালাগালি ও ঝগড়া করা নিষেধ। 😡❌
🔞 𝟯. অশ্লীল ছবি বা ভিডিও দেওয়া যাবে না। 📵
📩 𝟰. অযথা মেসেজ স্প্যাম করা যাবে না। 🚫📨
💌 𝟱. কাউকে ইনবক্সে বিরক্ত করবেন না। 🙏
🔗 𝟲. অনুমতি ছাড়া লিংক বা বিজ্ঞাপন দেওয়া নিষেধ। 🚫📣
👑 𝟳. অ্যাডমিনের সাথে সম্মান দিয়ে কথা বলবেন। 🙇‍♂️✨
⚠️ 𝟴. নিয়ম ভাঙলে Warning বা Remove করা হবে। 🚨

✨━━━━━━━━━━━━━━━━━✨
🖤 𝐒𝐓𝐀𝐘 𝐀𝐂𝐓𝐈𝐕𝐄 ⚡
🫶 𝐑𝐄𝐒𝐏𝐄𝐂𝐓 𝐄𝐕𝐄𝐑𝐘𝐎𝐍𝐄 💞
🌸 𝐁𝐄 𝐇𝐀𝐏𝐏𝐘 😊

🕒 ${time}  •  🗓 ${date}
👑 𝐎𝐖𝐍𝐄𝐑 : 𝐈𝐏 𝐀𝐑𝐈𝐘𝐀𝐍

╰━━━〔 𝐓𝐇𝐀𝐍𝐊 𝐘𝐎𝐔 💖 〕━━━╯`,
      attachment: await global.utils.getStreamFromURL(image)
    });
  }
};
