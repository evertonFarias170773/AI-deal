import axios from 'axios';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve('d:/e-deal/.env') });

const apiUrl = process.env.UAZAPI_URL || '';
const token = process.env.UAZAPI_TOKEN || '';
const instanceId = process.env.WHATSAPP_INSTANCE_ID || '';

async function testUazapiConnection() {
    console.log(`Testing UAZAPI connection...`);
    console.log(`URL: ${apiUrl}`);
    console.log(`Instance ID: ${instanceId}`);

    // Test endpoint to fetch instance status. Change according to UAZAPI doc if needed.
    // Assuming a common Evolution API / UAZAPI route like /instance/connectionState/{{instance}}
    const url = `${apiUrl}/instance/connectionState/${instanceId}`;

    try {
        const response = await axios.get(url, {
            headers: {
                'apikey': token,
                'Authorization': `Bearer ${token}`
            }
        });

        console.log('✅ Status Code:', response.status);
        console.log('✅ Response:', JSON.stringify(response.data, null, 2));
    } catch (error: any) {
        console.error('❌ Error connecting to UAZAPI');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.error('Message:', error.message);
        }
    }
}

testUazapiConnection();
