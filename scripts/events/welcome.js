const fs = require('fs-extra');
const path = require('path');

module.exports = {
  config: {
    name: "welcome",
    version: "8.0",
    author: "ARIYAN",
    category: "events"
  },
  onStart: async ({ threadsData, event, message, usersData, api }) => {
    if (event.logMessageType !== "log:subscribe") return;
    try {
      const threadID = event.threadID;
      const addedUser = event.logMessageData.addedParticipants[0];
      if (!addedUser) return;
      const addedUserId = addedUser.userFbId;
      const userName = addedUser.fullName || "New Member";
      const botID = api.getCurrentUserID();
      if (addedUserId === botID) return;

      let threadName = "Group";
      let memberCount = 1;
      try {
        const threadInfo = await threadsData.get(threadID) || {};
        if (threadInfo.threadName) threadName = threadInfo.threadName;
        if (threadInfo.memberCount) memberCount = threadInfo.memberCount;
        else if (threadInfo.members) memberCount = Array.isArray(threadInfo.members) ? threadInfo.members.length : Object.keys(threadInfo.members).length;
      } catch {}

      const adderId = event.author;
      let adderName = "Admin";
      try { adderName = await usersData.getName(adderId) || "Admin"; } catch {}

      const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka" }));
      const hour = now.getHours();
      let hour12 = hour % 12 || 12;
      let ampm = hour >= 12 ? "PM" : "AM";
      let minute = now.getMinutes().toString().padStart(2, "0");
      const timeStr = `${hour12}:${minute} ${ampm}`;

      const body =
`╔══❀═══◄░❀ ░►═══❀══╗
✨ আসসালামু আলাইকুম ✨
╚══❀═══◄░❀ ░►═══❀══╝
╔═══════════════════╗
͢⎯⃝◤꙰⃟🍒 ${threadName} ꙰⃟🦋⎯͢⎯
╚═══════════════════╝
☆✼★━━━━━━━━━━━━★✼☆
✹◢█𖣐◣ 💖◢𖣐█◣✹
✹ █ 𝗪𝗘𝗟𝗖𝗢𝗠𝗘 █ ✹
✹◥█𖣐█💛█𖣐█◤✹
✹◥█𖣐💚𖣐█◤✹
✹◥🖤🖤◤✹
✹🔻✹
☆✼★━━━━━━━━━━━━★✼☆
${userName}
আ্ঁপ্ঁনা্ঁকে্ঁ গ্রু্ঁপে্ঁর্ঁ প্ঁক্ষ্ঁ থে্ঁকে্ঁ জা্ঁনা্ঁই্ঁ ৷৷ 💐 আ্ঁন্ত্ঁরি্ঁক্ঁ স্বা্ঁগ্ঁত্ঁম্ঁ 💐 ।।
🌿 『 𝐀𝐃𝐃𝐄𝐃 𝐁𝐘 』 ➤ ${adderName}
👥 『 𝐌𝐄𝐌𝐁𝐄𝐑 𝐍𝐎 』 ➤「 ${memberCount} 」
🕒 『 𝐓𝐈𝐌𝐄 』 ➤ ${timeStr}
☆✼★━━━━━━━━━━━━★✼☆
╔══❀═══◄░❀ ░►═══❀══╗
🌹 এ্ঁক্ঁটি্ঁ গা্ঁছে্ঁ দু্ঁই্ঁটি্ঁ গো্ঁলা্ঁপ্ঁ 🌹
🌹 এ্ঁক্ঁটি্ঁ গো্ঁলা্ঁপ্ঁ লা্ঁল্ঁ,🌹
━━━━━━━━━━━━━━━━━━━
͢⎯⃝◤꙰⃟🍒 ${threadName} ꙰⃟🦋⎯͢⎯
━━━━━━━━━━━━━━━━━━━
গ্রু্ঁপে্ঁ আ্ঁপ্ঁনা্ঁর্ঁ ভা্ঁলো্ঁবা্ঁসা্ঁ থা্ঁকু্ঁক্ঁ চি্ঁর্ঁকা্ঁল্ঁ 💞
╚══❀═══◄░❀ ░►═══❀══╝
🦋★😘★🦋
✧🌺✧🌺✧🌺
✨ 『 𝐄𝐍𝐉𝐎𝐘 𝐘𝐎𝐔𝐑 𝐒𝐓𝐀𝐘 』 ✨
🌸 『 𝐒𝐓𝐀𝐘 𝐀𝐂𝐓𝐈𝐕𝐄 』 🌸
━━━━━━━━━━━━━━━━━━━
𓆩»̶̶͓͓͓̽̽̽𝆠꯭፝֟𝐍𝐈𝐉𝐇𝐔𝐌 𝐂𝐇𝐀𝐓 𝐁𝐎𝐓𝆠꯭፝֟𝆠꯭፝֟𓆪🎀
━━━━━━━━━━━━━━━━━━━`;

      const mentions = [{ tag: userName, id: addedUserId }];
      if (adderId) mentions.push({ tag: adderName, id: adderId });

      // নতুন ভিডিও দিয়ে Welcome
      try {
        const video = await global.utils.getStreamFromURL("https://files.catbox.moe/9rybyn.mp4");
        return message.reply({ body, attachment: video, mentions });
      } catch {
        return message.reply({ body, mentions });
      }

    } catch (e) {
      console.error("[Welcome Error]:", e);
    }
  }
};
