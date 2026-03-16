const fs = require('fs');
const path = require('path');

const settingsPath = path.join(__dirname, 'settings.json');

function isEnabled() {
    try {
        if (fs.existsSync(settingsPath)) {
            const data = JSON.parse(fs.readFileSync(settingsPath));
            return data.enabled === true;
        }
    } catch (e) { return false; }
    return false;
}

async function handleAntilink(client, msg) {
    try {
        const body = msg.body ? msg.body.trim().toLowerCase() : '';
        const chat = await msg.getChat();

        // 1️⃣ Commands On/Off
        if (body === '.antilink on') {
            fs.writeFileSync(settingsPath, JSON.stringify({ enabled: true }));
            await msg.reply('✅ Antilink cha3lat! (Ghadi nmsa7 ay link tla7).');
            return true;
        }
        if (body === '.antilink off') {
            fs.writeFileSync(settingsPath, JSON.stringify({ enabled: false }));
            await msg.reply('❌ Antilink tfat.');
            return true;
        }

        // 2️⃣ Check wach khddama
        if (!isEnabled()) return false;

        // 3️⃣ Protection Logic
        if (chat.isGroup) {
            const linkPattern = /chat.whatsapp.com|http|www\./gi;
            
            if (linkPattern.test(body)) {
                const authorId = msg.author || msg.from;
                const botId = client.info.wid._serialized;

                // Mat-msa7ch message dyal l-bot rrasou
                if (authorId === botId) return false;

                const participants = chat.participants;
                const bot = participants.find(p => p.id._serialized === botId);
                const user = participants.find(p => p.id._serialized === authorId);

                // A. Check wach l-bot admin (Bach i-9der i-msa7)
                if (!bot || !bot.isAdmin) {
                    return false; 
                }

                // B. Check wach li la7 l-link machi admin (L-Admins khllihom i-lou7ou)
                if (user && (user.isAdmin || user.isSuperAdmin)) {
                    return false;
                }

                // C. Action: Msa7 l-link GHIR BOHDOU
                console.log(`🗑️ Antilink: Msa7t link mn ${authorId}`);
                
                try {
                    await msg.delete(true); // Msa7 l-message l-kolchi
                    // Mat-zidch hna removeParticipants bach ma-i-wellich kiy-kicki
                } catch (err) {
                    console.error('❌ Error f msi7 l-link:', err.message);
                }
                return true;
            }
        }
    } catch (error) {
        console.error('🔴 Error f antilink:', error.message);
    }
    return false;
}

module.exports = { handleAntilink };