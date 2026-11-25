const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "welcome",
    version: "6.0.0",
    author: "ARIYAN",
    countDown: 5,
    role: 0,
    description: "Welcome with group logo + member logo auto",
    category: "events"
  },

  onStart: async function () {},

  onEvent: async function ({ api, event }) {
    if (event.logMessageType !== "log:subscribe") return;

    const threadID = event.threadID;
    const added = event.logMessageData.addedParticipants;
    const adderID = event.author;

    if (added.some(u => u.userFbId == api.getCurrentUserID())) return;

    // গ্রুপের নাম + গ্রুপের লোগো অটো
    let groupName = "আমাদের গ্রুপ";
    let memberCount = "?";
    let groupLogo = null;
    try {
      const info = await api.getThreadInfo(threadID);
      groupName = info.threadName;
      memberCount = info.participantIDs.length;
      groupLogo = info.imageSrc; // গ্রুপের লোগো
    } catch {}

    // টাইম অটো
    const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka" }));
    const hour = now.getHours();
    let hour12 = hour % 12 || 12;
    let ampm = hour >= 12 ? "PM" : "AM";
    let minute = now.getMinutes().toString().padStart(2, "0");
    const timeStr = `${hour12}:${minute} ${ampm}`;

    for (const user of added) {
      const newID = user.userFbId;
      const newName = user.fullName;

      let adderName = "একজন বন্ধু";
      try {
        const adderInfo = await api.getUserInfo(adderID);
        adderName = adderInfo[adderID].name;
      } catch {}

      // মেম্বারের লোগো / প্রোফাইল পিক অটো
      const memberLogo = `https://graph.facebook.com/${newID}/picture?width=720&height=720&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662e`;

      const msg =
`╔══❀═══◄░❀ ░►═══❀══╗
✨ আসসালামু আলাইকুম ✨
╚══❀═══◄░❀ ░►═══❀══╝
╔═══════════════════╗
͢⎯⃝◤꙰⃟🍒 ${groupName} ꙰⃟🦋⎯͢⎯
╚═══════════════════╝
☆✼★━━━━━━━━━━━━★✼☆
✹◢█𖣐◣ 💖◢𖣐█◣✹
✹ █ 𝗪𝗘𝗟𝗖𝗢𝗠𝗘 █ ✹
✹◥█𖣐█💛█𖣐█◤✹
✹◥█𖣐💚𖣐█◤✹
✹◥🖤🖤◤✹
✹🔻✹
☆✼★━━━━━━━━━━━━★✼☆
${newName}
আপনাকে গ্রুপের পক্ষ থেকে জানাই ৷৷ 💐 আন্তরিক স্বাগতম 💐 ।।
🌿 『 𝐀𝐃𝐃𝐄𝐃 𝐁𝐘 』 ➤ ${adderName}
👥 『 𝐌𝐄𝐌𝐁𝐄𝐑 𝐍𝐎 』 ➤「 ${memberCount} 」
🕒 『 𝐓𝐈𝐌𝐄 』 ➤ ${timeStr}
☆✼★━━━━━━━━━━━━★✼☆
╔══❀═══◄░❀ ░►═══❀══╗
🌹 একটি গাছে দুইটি গোলাপ 🌹
🌹 একটি গোলাপ লাল,🌹
━━━━━━━━━━━━━━━━━━━
͢⎯⃝◤꙰⃟🍒 ${groupName} ꙰⃟🦋⎯͢⎯
━━━━━━━━━━━━━━━━━━━
গ্রুপে আপনার ভালোবাসা থাকুক চিরকাল 💞
╚══❀═══◄░❀ ░►═══❀══╝
🦋★😘★🦋
✧🌺✧🌺✧🌺
✨ 『 𝐄𝐍𝐉𝐎𝐘 𝐘𝐎𝐔𝐑 𝐒𝐓𝐀𝐘 』 ✨
🌸 『 𝐒𝐓𝐀𝐘 𝐀𝐂𝐓𝐈𝐕𝐄 』 🌸
━━━━━━━━━━━━━━━━━━━`;

      // ছবি ডাউনলোড করে পাঠানো
      const attachments = [];
      try {
        // ১. মেম্বারের লোগো
        const memberPath = path.join(__dirname, `cache_member_${newID}.jpg`);
        const memberRes = await axios.get(memberLogo, { responseType: "arraybuffer" });
        fs.writeFileSync(memberPath, Buffer.from(memberRes.data));
        attachments.push(fs.createReadStream(memberPath));

        // ২. গ্রুপের লোগো - যদি থাকে
        if (groupLogo) {
          const groupPath = path.join(__dirname, `cache_group_${threadID}.jpg`);
          const groupRes = await axios.get(groupLogo, { responseType: "arraybuffer" });
          fs.writeFileSync(groupPath, Buffer.from(groupRes.data));
          attachments.push(fs.createReadStream(groupPath));
        }

        await api.sendMessage({
          body: msg,
          attachment: attachments,
          mentions: [
            { tag: newName, id: newID },
            { tag: adderName, id: adderID }
          ]
        }, threadID);

        // ক্যাশ ডিলিট
        try { fs.unlinkSync(memberPath); } catch {}
        try { if (groupLogo) fs.unlinkSync(path.join(__dirname, `cache_group_${threadID}.jpg`)); } catch {}

      } catch {
        // ছবি না আসলে শুধু লেখা যাবে
        await api.sendMessage({
          body: msg,
          mentions: [
            { tag: newName, id: newID },
            { tag: adderName, id: adderID }
          ]
        }, threadID);
      }
    }
  }
};
