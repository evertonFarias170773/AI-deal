import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();
/**
 * Uazapi Service
 * Serviço destinado a escutar e responder mensagens do WhatsApp via Uazapi.
 */
// Interface básica para resposta
export class UazapiService {
    apiUrl;
    token;
    instanceId;
    constructor() {
        this.apiUrl = process.env.UAZAPI_URL || '';
        this.token = process.env.UAZAPI_TOKEN || '';
        this.instanceId = process.env.WHATSAPP_INSTANCE_ID || '';
        if (!this.apiUrl || !this.token || !this.instanceId) {
            console.warn('[UazapiService] UAZAPI credenciais incompletas no .env!');
        }
    }
    /**
     * Envia uma mensagem de texto simples
     */
    async enviarMensagem(numeroDestino, mensagem) {
        try {
            // Ajuste o endpoint conforme a doc da UAZAPI (ex: /message/sendText)
            const url = `${this.apiUrl}/message/sendText/${this.instanceId}`;
            const response = await axios.post(url, {
                number: numeroDestino,
                options: { delay: 1500, presence: "typing" }, // Mantém digitando um tempo para ser humano
                textMessage: {
                    text: mensagem
                }
            }, {
                headers: {
                    'apikey': this.token,
                    'Content-Type': 'application/json'
                }
            });
            return response.status === 200 || response.status === 201;
        }
        catch (error) {
            console.error(`[UazapiService] Erro ao enviar mensagem para ${numeroDestino}:`, error.message);
            return false;
        }
    }
}
//# sourceMappingURL=uazapiService.js.map