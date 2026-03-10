import axios from 'axios';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve('d:/e-deal/.env') });

const apiUrl = process.env.UAZAPI_URL || '';
const token = process.env.UAZAPI_TOKEN || '';
const instanceId = process.env.WHATSAPP_INSTANCE_ID || '';

async function testSendMessage() {
    console.log(`Testing UAZAPI Send Message...`);
    console.log(`URL: ${apiUrl}`);
    console.log(`Instance ID: ${instanceId}`);

    const url = `${apiUrl}/message/sendText/${instanceId}`;
    console.log(`Endpoint: ${url}`);

    // Send to the same number connected just for testing
    const numeroDestino = '555181564081';

    try {
        const response = await axios.post(
            url,
            {
                number: numeroDestino,
                options: { delay: 1500, presence: "typing" },
                text: "Olá! Este é um teste do Agente IA conectado via webhook."
            },
            {
                headers: {
                    'apikey': token,
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        console.log('✅ Status Code:', response.status);
        console.log('✅ Response:', JSON.stringify(response.data, null, 2));
    } catch (error: any) {
        console.error('❌ Error sending message');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.error('Message:', error.message);
        }
    }
}

testSendMessage();
