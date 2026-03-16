const { MessageMedia } = require('whatsapp-web.js');

module.exports = {
    name: 'menu',
    async execute(client, message, args) {
        // --- L-KTiba dyal l-Menu ---
        const text = `◈══ SYSTEM MENU ══◈

⟡ ADMIN
▫ .add
▫ .kick
▫ .group open
▫ .group close
▫ .link
▫ .antilink on/off
▫ .antiprivado on/off

⟡ DOWNLOADS
▫ .ig
▫ .tiktok
▫ .yt
▫ .music
▫ .pinterest
▫ .wallpaper

⟡ UTILITIES
▫ .sticker
▫ .toimg
▫ .code
▫ .shortlink
▫ .tr
▫ .meteo
▫ .vcl

⟡ GENERAL
▫ .menu

◈══ DEV INFO ══◈
▫ IG : @[Dir Insta]
▫ TT : @[Dir TikTok]
▫ WA : +[Dir Nmra]
`;

        try {
            const imageUrl = 'https://i.postimg.cc/fb0xxm2Q/menu.jpg';
            const media = await MessageMedia.fromUrl(imageUrl);

            // ✅ FIX: Khdem b message.reply blast client.sendMessage
            // Bach dima i-jawbek f l-blassa fin derti l-amr (Group wla Prv)
            await message.reply(media, undefined, { caption: text });

        } catch (err) {
            console.error("🔴 Error f menu plugin:", err);
            // Ila t-3ekssat t-tsewira, i-sift ghir l-ktiba
            await message.reply(text);
        }
    }
};