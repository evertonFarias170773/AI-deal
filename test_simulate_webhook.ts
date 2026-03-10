import axios from 'axios';

async function simulateWebhook() {
    console.log('Simulating UAZAPI webhook request...');

    // Simulando o payload padrão da UAZAPI (baseado na Evolution API v2)
    const payload = {
        "event": "messages.upsert",
        "instance": "e-dinho",
        "data": {
            "key": {
                "remoteJid": "555181564081@s.whatsapp.net",
                "fromMe": false,
                "id": "BAE5ABCDEF12345"
            },
            "pushName": "Everton",
            "message": {
                "conversation": "Tem cordão 30mm?"
            },
            "messageType": "conversation"
        },
        "destination": "https://polite-dogs-stick.loca.lt/webhook/uazapi",
        "date_time": "2026-03-07T20:45:00.000Z",
        "sender": "555181564081@s.whatsapp.net",
        "server_url": "https://edeal.uazapi.com",
        "apikey": "0e0c33f0-4a11-4a0f-b038-fe8e453121e5"
    };

    try {
        const response = await axios.post('http://localhost:3001/webhook/uazapi', payload, {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        console.log('✅ Webhook sent successfully! Status:', response.status);
    } catch (e: any) {
        console.error('❌ Error sending webhook:', e.message);
    }
}

simulateWebhook();
