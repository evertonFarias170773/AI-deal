import express from 'express';
import dotenv from 'dotenv';
import { UazapiService } from './services/uazapiService.js';
import { PropostaService } from './services/propostaService.js';
import { OpenAIService } from './services/openaiService.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

// Middle de Debug Global
app.use((req, res, next) => {
    console.log(`[HTTP REQ] ${req.method} ${req.url}`);
    next();
});

const uazapiService = new UazapiService();

// Health Check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', msg: 'Servidor Agente WhatsApp On!' });
});

// Endpoint Webhook para receber as mensagens da UAZAPI
app.post('/webhook/uazapi', async (req, res) => {
    // Retorna rapidamente 200 para a API não refazer a chamada
    res.status(200).send('OK');

    try {
        const payload = req.body;

        // Validar se é uma mensagem de texto recebida.
        // O payload exato dependerá da versão/estrutura exata do seu webhook na UAZAPI.
        console.log('[Webhook] Recebido (simplificado):', JSON.stringify({ EventType: payload.EventType, message: payload.message }, null, 2));

        const source = payload.instanceName || payload.instance || payload.instanceId;

        // Validar e extrair os dados corretos da UAZAPI
        if (payload.EventType !== 'messages' || !payload.message) {
            return; // Ignora outros eventos (status de envio, etc)
        }

        const msgObject = payload.message;

        // Evita responder as próprias mensagens enviadas pela API (loop infinito)
        if (msgObject.fromMe || msgObject.wasSentByApi) {
            console.log('[Webhook] Ignorando mensagem enviada por mim mesmo.');
            return;
        }

        const remoteJid = msgObject.sender_pn || msgObject.chatid;
        const pushName = msgObject.senderName || "Cliente";
        const msgText = msgObject.text || msgObject.content;

        if (!remoteJid || !msgText) {
            console.log('[Webhook] Faltando remoteJid ou msgText. Mensagem ignorada.');
            return; // Mensagem inválida para processar
        }

        console.log(`[WhatsApp] Mensagem válida de ${pushName} (${remoteJid}): ${msgText}`);

        // --- INTEGRAÇÃO COM IA E SUPABASE AQUI ---
        // Repassa a mensagem limpa para a Inteligência Artificial pensar e consultar o banco.
        // O OpenAIService já faz a orquestração segura do banco.
        const respostaIA = await OpenAIService.processarMensagem(msgText, remoteJid);

        // Devolve a resposta final, elaborada pela IA a partir do banco de dados, via WhatsApp.
        await uazapiService.enviarMensagem(remoteJid, respostaIA);

    } catch (error: any) {
        console.error('[Webhook] Exceção:', error.message);
    }
});

app.listen(port, () => {
    console.log(`🤖 Servidor Agente em execução em: http://localhost:${port}`);
    console.log(`🔗 Webhook para UAZAPI: http://localhost:${port}/webhook/uazapi`);
});
