const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "autologin",
    version: "2.0",
    author: "ARIYAN",
    description: "বট লগআউট হলে API ছাড়া অটো লগইন হবে"
  },

  onStart: async function ({ api }) {
    console.log("✅ [ARIYAN] Auto Login চালু - API লাগবে না");

    setInterval(async () => {
      try {
        const appStatePath = path.join(__dirname, "../../appstate.json");
        if (!fs.existsSync(appStatePath)) {
          console.log("❌ [ARIYAN] appstate.json নাই, একবার লগইন করো");
          return;
        }

        const me = await api.getCurrentUserID();
        if (!me) {
          console.log("⚠️ [ARIYAN] বট লগআউট হইছে, অটো লগইন এর জন্য রিস্টার্ট দিচ্ছি...");
          process.exit(1);
        }
      } catch (e) {
        console.log("⚠️ [ARIYAN] লগআউট ধরা পড়ছে, রিস্টার্ট দিচ্ছি...");
        process.exit(1);
      }
    }, 2 * 60 * 1000); // প্রতি ২ মিনিট পর পর চেক
  }
};
