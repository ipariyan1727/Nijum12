const fs = require("fs-extra");
const axios = require("axios");
const { loadImage, createCanvas } = require("canvas");

module.exports = {
  config: {
    name: "edit",
    aliases: ["photoedit", "ed"],
    version: "1.0.0",
    author: "ARIYAN",
    countDown: 5,
    role: 0,
    description: "ছবি দিয়ে যা বলবা তাই এডিট করবে - ফেক গার্লফ্রেন্ড / বয়ফ্রেন্ড",
    category: "fun",
    guide: "{pn} <লেখা> - ছবিতে Reply দিয়ে লিখো\nযেমন: {pn} ফেক গার্লফ্রেন্ড এড করে দেও"
  },

  onStart: async function ({ event, message, args }) {
    try {
      const cacheDir = __dirname + "/cache";
      if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir, { recursive: true });

      // ছবি আছে কিনা চেক
      let imgUrl = "";
      if (event.messageReply && event.messageReply.attachments && event.messageReply.attachments[0]) {
        imgUrl = event.messageReply.attachments[0].url;
      } else if (event.attachments && event.attachments[0]) {
        imgUrl = event.attachments[0].url;
      } else {
        return message.reply("❌ একটা ছবিতে Reply দিয়ে লিখো!\n\nযেমন:\n• edit ফেক গার্লফ্রেন্ড এড করে দেও\n• edit ফেক বয়ফ্রেন্ড এড করে দেও\n• edit এই ছবিতে সুন্দর করে লিখো I Love You\n\n» 👑 ARIYAN");
      }

      const prompt = args.join(" ").toLowerCase();
      if (!prompt) return message.reply("❌ কি এডিট করবো লিখো!\nযেমন: edit ফেক গার্লফ্রেন্ড এড করে দেও\n\n» 👑 ARIYAN");

      const ts = Date.now();
      const myPicPath = `${cacheDir}/edit_my_${ts}.jpg`;
      const partnerPicPath = `${cacheDir}/edit_partner_${ts}.jpg`;
      const outPath = `${cacheDir}/edit_out_${ts}.jpg`;

      const myRes = await axios.get(imgUrl, { responseType: "arraybuffer" });
      fs.writeFileSync(myPicPath, Buffer.from(myRes.data));
      const myImg = await loadImage(myPicPath);

      // ===== ফেক গার্লফ্রেন্ড / বয়ফ্রেন্ড চেক =====
      const isGirlfriend = prompt.includes("girlfriend") || prompt.includes("গার্লফ্রেন্ড") || prompt.includes("gf") || prompt.includes("মেয়ে") || prompt.includes("প্রেমিকা");
      const isBoyfriend = prompt.includes("boyfriend") || prompt.includes("বয়ফ্রেন্ড") || prompt.includes("bf") || prompt.includes("ছেলে") || prompt.includes("প্রেমিক");

      // যদি GF / BF চায়
      if (isGirlfriend || isBoyfriend) {
        // GF এর জন্য মেয়ের ছবি, BF এর জন্য ছেলের ছবি
        const partnerUrl = isGirlfriend
          ? "https://i.ibb.co/2kRZ4nY/default-avatar.png" // এখানে তুমি মেয়ের ছবির লিংক দিবা
          : "https://i.ibb.co/2kRZ4nY/default-avatar.png"; // এখানে ছেলের ছবির লিংক দিবা

        // তুমি চাইলে নিচের ২টা লিংক চেঞ্জ করে দাও - আমি করে দিবো
        const partnerRes = await axios.get(partnerUrl, { responseType: "arraybuffer" }).catch(() => null);
        if (!partnerRes) return message.reply("❌ পার্টনার ছবি লোড হয় নাই!");

        fs.writeFileSync(partnerPicPath, Buffer.from(partnerRes.data));
        const partnerImg = await loadImage(partnerPicPath);

        // ২ জনকে পাশাপাশি বসানো
        const W = 1000, H = 600;
        const canvas = createCanvas(W, H);
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, W, H);

        // বামে তোমার ছবি, ডানে GF/BF
        ctx.drawImage(myImg, 0, 0, W / 2, H);
        ctx.drawImage(partnerImg, W / 2, 0, W / 2, H);

        // মাঝখানে ❤️
        ctx.font = "bold 80px Sans";
        ctx.textAlign = "center";
        ctx.fillStyle = "#ff2d55";
        ctx.fillText("❤️", W / 2, H / 2 + 30);

        // নিচে লেখা
        ctx.fillStyle = "#fff";
        ctx.font = "bold 32px Sans";
        const label = isGirlfriend ? "My Fake Girlfriend ❤️" : "My Fake Boyfriend ❤️";
        ctx.fillText(label, W / 2, H - 20);

        fs.writeFileSync(outPath, canvas.toBuffer("image/jpeg", { quality: 0.92 }));
        await message.reply({ body: `✅ হয়ে গেছে! ${label}\n\n» 👑 ARIYAN`, attachment: fs.createReadStream(outPath) });
      } else {
        // ===== অন্য যেকোনো লেখা - ছবির উপর লিখে দিবে =====
        const W = myImg.width;
        const H = myImg.height;
        const canvas = createCanvas(W, H);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(myImg, 0, 0, W, H);

        // নিচে কালো শেড
        const grad = ctx.createLinearGradient(0, H - 180, 0, H);
        grad.addColorStop(0, "rgba(0,0,0,0)");
        grad.addColorStop(1, "rgba(0,0,0,0.8)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, H - 180, W, 180);

        // তুমি যা লিখছো তাই বসাবে
        const text = args.join(" ");
        ctx.fillStyle = "#fff";
        ctx.font = `bold ${Math.floor(W / 15)}px Sans`;
        ctx.textAlign = "center";
        ctx.fillText(text, W / 2, H - 40);
        ctx.font = `bold ${Math.floor(W / 30)}px Sans`;
        ctx.fillText("— ARIYAN ❤️", W / 2, H - 10);

        fs.writeFileSync(outPath, canvas.toBuffer("image/jpeg", { quality: 0.92 }));
        await message.reply({ body: `✅ এডিট হয়ে গেছে: ${text}\n\n» 👑 ARIYAN`, attachment: fs.createReadStream(outPath) });
      }

      [myPicPath, partnerPicPath, outPath].forEach(p => { try { fs.unlinkSync(p); } catch {} });

    } catch (e) {
      console.log(e);
      message.reply("❌ এডিট করতে পারলাম না, আবার চেষ্টা করো!\n\n» 👑 ARIYAN");
    }
  }
};
