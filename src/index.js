import express from 'express';
import dotenv from 'dotenv';
import { UazapiService } from './services/uazapiService.js';
import { PropostaService } from './services/propostaService.js';
import { OpenAIService } from './services/openaiService.js';
dotenv.config();
const app = express();
const port = process.env.PORT || 3000;
app.use(express.json());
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
        // Geralmente envolve payload.data.message...
        console.log('[Webhook] Recebido:', JSON.stringify(payload, null, 2));
        const source = payload.instance || payload.instanceId;
        // Ignorar respostas do nosso próprio bot (evitar loop infinito)
        if (payload.event === 'messages.update' || payload.fromMe === true)
            return;
        // Localizando a mensagem e os dados de quem enviou.
        // Estes caminhos (data.message, data.pushName, data.remoteJid) são exemplos da API baileys genérica.
        // É recomendável ajustar conforme o log `req.body`.
        const remoteJid = payload?.data?.key?.remoteJid;
        const isFromMe = payload?.data?.key?.fromMe;
        const pushName = payload?.data?.pushName;
        const msgText = payload?.data?.message?.conversation || payload?.data?.message?.extendedTextMessage?.text;
        if (!remoteJid || isFromMe || !msgText) {
            return; // Mensagem inválida para processar
        }
        console.log(`[WhatsApp] Mensagem de ${pushName} (${remoteJid}): ${msgText}`);
        // --- INTEGRAÇÃO COM IA E SUPABASE AQUI ---
        // Exemplo: O agente fará um function calling caso julgue ser sobre proposta.
        // Simulando o contexto de uma solicitação de proposta
        if (msgText.toLowerCase().includes('proposta') || msgText.toLowerCase().includes('orçamento')) {
            const propostas = await PropostaService.listarPropostasPorCliente(remoteJid);
            let respostaIA = `Olá ${pushName || 'cliente'}, analisando nossas propostas para o seu número... `;
            if (propostas && propostas.length > 0) {
                respostaIA += `Encontrei a proposta de ID #${propostas[0].id} com status de "${propostas[0].status}". O valor dela é R$ ${propostas[0].valorTotal}. O que mais você gostaria de saber?`;
            }
            else {
                respostaIA += `No momento não localizei propostas recentes utilizando seu número de WhatsApp. Deseja fazer um novo orçamento com os itens que precisa?`;
            }
            await uazapiService.enviarMensagem(remoteJid, respostaIA);
        }
        else {
            // Prompt genérico
            await uazapiService.enviarMensagem(remoteJid, `Olá! Sou o agente virtual do ERP. Vi que você falou "${msgText}". Estou sendo treinado com o conhecimento de orçamentos e em breve saberei criar novos faturamentos!`);
        }
    }
    catch (error) {
        console.error('[Webhook] Exceção:', error.message);
    }
});
app.listen(port, () => {
    console.log(`🤖 Servidor Agente em execução em: http://localhost:${port}`);
    console.log(`🔗 Webhook para UAZAPI: http://localhost:${port}/webhook/uazapi`);
});
//# sourceMappingURL=index.js.map