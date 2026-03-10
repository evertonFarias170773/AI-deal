import OpenAI from 'openai';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve('d:/e-deal/.env') });

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

async function testOpenAI() {
    console.log('Testing OpenAI connection...');
    try {
        const response = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [{ role: 'user', content: 'Ping' }],
        });
        console.log('✅ OpenAI Response:', response.choices[0]?.message?.content);
    } catch (error: any) {
        console.error('❌ OpenAI Error:', error.message, error);
    }
}

testOpenAI();
