const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "welcome",
    version: "5.0",
    author: "ARIYAN",
    category: "events"
  },

  onStart: async ({ threadsData, event, message, usersData, api }) => {
    if (event.logMessageType !== "log:subscribe") return;
    try {
      const threadID = event.threadID;
      const addedUser = event.logMessageData.addedParticipants[0];
      const addedUserId = addedUser.userFbId;
      const userName = addedUser.fullName;
      const botID = api.getCurrentUserID();
      if (addedUserId === botID) return;

      const threadInfo = await threadsData.get(threadID) || {};
      const threadName = threadInfo.threadName || "Group";
      const memberCount = threadInfo.members ? (Array.isArray(threadInfo.members) ? threadInfo.members.length : Object.keys(threadInfo.members).length) : 1;

      const adderId = event.author;
      const [userAvatar, adderAvatar, adderName] = await Promise.all([
        usersData.getAvatarUrl(addedUserId),
        usersData.getAvatarUrl(adderId),
        usersData.getName(adderId)
      ]);
      const groupImage = threadInfo.imageSrc || 'https://i.imgur.com/7Qk8k6c.png';

      // টাইম অটো
      const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka" }));
      const hour = now.getHours();
      let hour12 = hour % 12 || 12;
      let ampm = hour >= 12 ? "PM" : "AM";
      let minute = now.getMinutes().toString().padStart(2, "0");
      const timeStr = `${hour12}:${minute} ${ampm}`;

      // ছবি ডাউনলোড - মেম্বার লোগো + গ্রুপ লোগো
      const tempDir = path.join(__dirname, '..', '..', 'temp');
      await fs.ensureDir(tempDir);
      const attachments = [];

      try {
        const mRes = await axios.get(userAvatar, { responseType: "arraybuffer", headers: { "User-Agent": "Mozilla/5.0" } });
        const mPath = path.join(tempDir, `welcome_member_${Date.now()}.jpg`);
        fs.writeFileSync(mPath, Buffer.from(mRes.data));
        attachments.push(fs.createReadStream(mPath));
        setTimeout(() => { if (fs.existsSync(mPath)) fs.unlinkSync(mPath); }, 15000);
      } catch {}

      try {
        const gRes = await axios.get(groupImage, { responseType: "arraybuffer", headers: { "User-Agent": "Mozilla/5.0" } });
        const gPath = path.join(tempDir, `welcome_group_${Date.now()}.jpg`);
        fs.writeFileSync(gPath, Buffer.from(gRes.data));
        attachments.push(fs.createReadStream(gPath));
        setTimeout(() => { if (fs.existsSync(gPath)) fs.unlinkSync(gPath); }, 15000);
      } catch {}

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
┊┊┊┊┊┊┊⇣❥
┊┊┊┊┊┊⇣❥
┊┊┊┊┊⇣❥
┊┊┊┊⇣❥
┊┊┊⇣❥
┊┊⇣❥
┊⇣❥
✨ 『 𝐄𝐍𝐉𝐎𝐘 𝐘𝐎𝐔𝐑 𝐒𝐓𝐀𝐘 』 ✨
🌸 『 𝐒𝐓𝐀𝐘 𝐀𝐂𝐓𝐈𝐕𝐄 』 🌸
━━━━━━━━━━━━━━━━━━━
𓆩»̶̶͓͓͓̽̽̽𝆠꯭፝֟𝐍𝐈𝐉𝐇𝐔𝐌 𝐂𝐇𝐀𝐓 𝐁𝐎𝐓𓆪🎀
━━━━━━━━━━━━━━━━━━━`;

      await message.reply({
        body,
        attachment: attachments.length > 0 ? attachments : undefined,
        mentions: [
          { tag: userName, id: addedUserId },
          { tag: adderName, id: adderId }
        ]
      });

    } catch (e) {
      console.error("[Welcome Model Error]:", e);
      const u = event.logMessageData.addedParticipants[0];
      await message.send({ body: `🌸 Welcome ${u.fullName} 💖` });
    }
  }
};
