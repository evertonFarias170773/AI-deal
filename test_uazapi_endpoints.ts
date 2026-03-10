import axios from 'axios';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve('d:/e-deal/.env') });

const apiUrl = process.env.UAZAPI_URL || '';
const token = process.env.UAZAPI_TOKEN || '';

async function fetchInstances() {
    console.log(`Testing Fetch Instances...`);

    // Test common Evolution API endpoints
    const endpointsToTest = [
        `${apiUrl}/instance/fetchInstances`,
        `${apiUrl}/instance/connectionState/e-dinho`,
        `${apiUrl}/message/sendText/e-dinho`,
        `${apiUrl}/send/text`
    ];

    for (const url of endpointsToTest) {
        console.log(`\nTesting: GET ${url}`);
        try {
            const response = await axios.get(url, {
                headers: {
                    'apikey': token,
                    'Authorization': `Bearer ${token}`
                }
            });
            console.log('✅ Status:', response.status);
            console.log('✅ Data:', JSON.stringify(response.data).substring(0, 200));
        } catch (error: any) {
            console.error(`❌ Error (${error.response?.status || error.message})`);
        }
    }
}

fetchInstances();
