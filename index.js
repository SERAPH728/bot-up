const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const fs = require('fs');
const path = require('path');
const express = require('express');

// 🟢 Logic Imports
const { handleAntilink } = require('./lib/antilink');
const { handleAntitag } = require('./lib/antitag');

// --- 📂 1. Folders & Paths ---
const libPath = path.join(__dirname, 'lib');
const settingsPath = path.join(libPath, 'settings.json');
const antiDeletePath = path.join(libPath, 'antidelete.json');
const antiViewOncePath = path.join(libPath, 'antiviewonce.json');
const ownerSettingsPath = path.join(libPath, 'owner.json');

if (!fs.existsSync(libPath)) fs.mkdirSync(libPath);

const initFile = (filePath, content) => {
    if (!fs.existsSync(filePath)) fs.writeFileSync(filePath, JSON.stringify(content));
};

initFile(settingsPath, { antiprivado: false });
initFile(antiDeletePath, { enabled: false });
initFile(antiViewOncePath, { enabled: false });
initFile(ownerSettingsPath, { ownerOnly: false });

// --- ⚙️ 2. Configuration Client ---
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: { 
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
    }
});

client.commands = new Map();

// --- 🧩 3. Plugins Auto-Load ---
const pluginsPath = path.join(__dirname, 'plugins');
if (fs.existsSync(pluginsPath)) {
    const commandFiles = fs.readdirSync(pluginsPath).filter(file => file.endsWith('.js'));
    for (const file of commandFiles) {
        try {
            const command = require(`./plugins/${file}`);
            if (command.name) client.commands.set(command.name, command);
        } catch (e) { console.error(`❌ Error plugin ${file}:`, e.message); }
    }
}

// --- ⚡ 4. Events ---
client.on('qr', (qr) => qrcode.generate(qr, { small: true }));
client.on('ready', () => console.log('\n🚀 BOT READY W KHEDDAM NADI!\n'));

// --- 📥 5. Message Handler ---
client.on('message_create', async (msg) => {
    try {
        const body = msg.body ? msg.body.trim().toLowerCase() : '';
        const isOwner = msg.fromMe; 
        const chatID = msg.fromMe ? msg.to : msg.from;

        // 🛡️ [A] TOGGLE COMMANDS (OWNER ONLY)
        if (isOwner) {
            if (body.startsWith('.owner only')) {
                const status = body.split(' ')[2] === 'on';
                fs.writeFileSync(ownerSettingsPath, JSON.stringify({ ownerOnly: status }));
                return msg.reply(`⚙️ Owner Only: *${status ? 'ON ✅' : 'OFF ❌'}*`);
            }
            if (body.startsWith('.antiviewonce')) {
                const status = body.split(' ')[1] === 'on';
                fs.writeFileSync(antiViewOncePath, JSON.stringify({ enabled: status }));
                return msg.reply(`👁️ Anti-ViewOnce: *${status ? 'ON ✅' : 'OFF ❌'}*`);
            }
            if (body.startsWith('.antidelete')) {
                const status = body.split(' ')[1] === 'on';
                fs.writeFileSync(antiDeletePath, JSON.stringify({ enabled: status }));
                return msg.reply(`🗑️ Anti-Delete: *${status ? 'ON ✅' : 'OFF ❌'}*`);
            }
        }

        // 🛡️ [B] OWNER ONLY CHECK
        const ownerConfig = JSON.parse(fs.readFileSync(ownerSettingsPath));
        if (ownerConfig.ownerOnly && !isOwner && body.startsWith('.')) return;

        // 🛡️ [C] ANTI-VIEWONCE (THE HEAVY LOGIC)
        if (msg.hasMedia) {
            const isVO = msg.isViewOnce || (msg._data && msg._data.isViewOnce) || (msg.rawData && msg.rawData.isViewOnce);
            if (isVO) {
                const avoConfig = JSON.parse(fs.readFileSync(antiViewOncePath));
                if (avoConfig.enabled && !isOwner) {
                    const media = await msg.downloadMedia();
                    if (media) {
                        const ownerNumber = client.info.wid._serialized;
                        const sender = msg.author || msg.from;
                        const caption = `🚨 *ANTI-VIEWONCE DETECTED* 🚨\n👤 *Mn:* @${sender.split('@')[0]}\n📱 *Type:* ${msg.type}`;
                        await client.sendMessage(ownerNumber, media, { caption, mentions: [sender], sendAudioAsVoice: msg.type === 'audio' });
                        console.log('✅ Anti-ViewOnce Busted!');
                    }
                }
            }
        }

        // 🛡️ [D] PROTECTIONS (Link/Tag)
        if (await handleAntilink(client, msg)) return;
        if (await handleAntitag(client, msg)) return;

        // 🛡️ [E] ANTI-PRIVADO
        const settings = JSON.parse(fs.readFileSync(settingsPath));
        if (settings.antiprivado && !msg.from.includes('@g.us') && !isOwner) {
            await msg.reply('⚠️ Privé Mamnou3!');
            const contact = await msg.getContact();
            await contact.block();
            return;
        }

        // 🛡️ [F] PLUGINS HANDLER (+ AUTO REACT)
        if (body.startsWith('.')) {
            const args = body.slice(1).trim().split(/ +/);
            const commandName = args.shift().toLowerCase();
            if (client.commands.has(commandName)) {
                try { await msg.react('🤖'); } catch (e) {}
                await client.commands.get(commandName).execute(client, msg, args);
            }
        }
    } catch (error) { console.error('🔴 Msg Error:', error.message); }
});

// --- 🗑️ 6. Anti-Delete Event ---
client.on('message_revoke_everyone', async (after, before) => {
    try {
        const config = JSON.parse(fs.readFileSync(antiDeletePath));
        if (!config.enabled || !before || before.fromMe) return;
        const ownerNumber = client.info.wid._serialized;
        const sender = before.author || before.from;
        const report = `🔰 *ANTIDELETE* 🔰\n👤 *Mn:* @${sender.split('@')[0]}\n💬 *Msg:* ${before.body || 'Media'}`;
        await client.sendMessage(ownerNumber, report, { mentions: [sender] });
        if (before.hasMedia) {
            const media = await before.downloadMedia();
            if (media) await client.sendMessage(ownerNumber, media, { caption: '*⬆️ Media li tms7*' });
        }
    } catch (e) { console.error('🔴 Anti-Delete Error:', e.message); }
});

// --- 🌍 7. Server ---
const app = express();
app.get('/', (req, res) => res.send('Bot Active'));
app.listen(3000);

client.initialize();