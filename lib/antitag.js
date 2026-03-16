const fs = require('fs');
const path = require('path');

const settingsPath = path.join(__dirname, 'antitag_settings.json');

function isEnabled() {
    try {
        if (fs.existsSync(settingsPath)) {
            const data = JSON.parse(fs.readFileSync(settingsPath));
            return data.enabled === true;
        }
    } catch (e) { return false; }
    return false;
}

async function handleAntitag(client, msg) {
    try {
        const body = msg.body ? msg.body.toLowerCase() : '';
        const chat = await msg.getChat();

        // 1️⃣ Commands On/Off
        if (body === '.antitag on') {
            fs.writeFileSync(settingsPath, JSON.stringify({ enabled: true }));
            await msg.reply('Antitag cha3lat! (Ghadi nmsa7 ay tag d @everyone)');
            return true;
        }
        if (body === '.antitag off') {
            fs.writeFileSync(settingsPath, JSON.stringify({ enabled: false }));
            await msg.reply(' Antitag tfat.');
            return true;
        }

        if (!isEnabled()) return false;

        if (chat.isGroup) {
            // Detect Mentions (@everyone / @all)
            const hasTag = /@everyone|@all|@all/gi.test(body) || msg.mentionEveryone;

            if (hasTag) {
                const authorId = msg.author || msg.from;
                const botId = client.info.wid._serialized;

                // Mat-msa7ch message dyal l-bot rrasou
                if (authorId === botId) return false;

                // Refresh participants bach n-choufu l-admins
                const participants = chat.participants;
                const user = participants.find(p => p.id._serialized === authorId);
                const bot = participants.find(p => p.id._serialized === botId);

                // Check Admin: L-admins khllihom i-taguiw, l-members msa7 lihom
                if (bot && bot.isAdmin) {
                    if (user && user.isAdmin) return false;

                    // 🛠️ ACTION: Msa7 l-message GHIR BOHDOU (Bla Kick)
                    console.log(`🗑️ Antitag: Msa7t message mn ${authorId}`);
                    
                    try {
                        await msg.delete(true); // Msa7 l-message l-kolchi
                        // Mat-zidch s-satar dyal removeParticipants hna
                    } catch (err) {
                        console.error('❌ Error flmsi7:', err.message);
                    }
                    return true;
                }
            }
        }
    } catch (error) {
        console.error(' Antitag Error:', error.message);
    }
    return false;
}

module.exports = { handleAntitag };