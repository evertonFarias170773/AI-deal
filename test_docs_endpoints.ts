import axios from 'axios';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve('d:/e-deal/.env') });

const apiUrl = process.env.UAZAPI_URL || '';
const token = process.env.UAZAPI_TOKEN || '';
const instanceId = process.env.WHATSAPP_INSTANCE_ID || '';

async function testDocsEndpoints() {
    console.log(`Testing Endpoints from UAZAPI Docs...`);
    console.log(`Base URL: ${apiUrl}`);

    console.log(`\n--- Test 1: GET /instance/status ---`);
    try {
        const responseStatus = await axios.get(`${apiUrl}/instance/status`, {
            headers: {
                'token': token // Docs say use 'token' header
            }
        });
        console.log('✅ Status code:', responseStatus.status);
        console.log('✅ Response:', JSON.stringify(responseStatus.data));
    } catch (e: any) {
        console.error('❌ Error /instance/status:', e.response?.status, JSON.stringify(e.response?.data) || e.message);
    }

    console.log(`\n--- Test 2: POST /send/text ---`);
    try {
        const responseSend = await axios.post(`${apiUrl}/send/text`,
            {
                number: "555181564081",
                text: "Teste de conexão via UAZAPI v2",
                instance: instanceId // just in case
            },
            {
                headers: {
                    'token': token,
                    'Content-Type': 'application/json'
                }
            });
        console.log('✅ Status code:', responseSend.status);
        console.log('✅ Response:', JSON.stringify(responseSend.data));
    } catch (e: any) {
        console.error('❌ Error /send/text:', e.response?.status, JSON.stringify(e.response?.data) || e.message);
    }
}

testDocsEndpoints();
