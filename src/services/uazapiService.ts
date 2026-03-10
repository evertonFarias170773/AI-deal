import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

/**
 * Uazapi Service
 * Serviço destinado a escutar e responder mensagens do WhatsApp via Uazapi.
 */

// Interface básica para resposta
export class UazapiService {
    private apiUrl: string;
    private token: string;
    private instanceId: string;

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
    async enviarMensagem(numeroDestino: string, mensagem: string): Promise<boolean> {
        try {
            // Agora usando o endpoint correto da UAZAPI: /send/text
            const url = `${this.apiUrl}/send/text`;

            const response = await axios.post(
                url,
                {
                    number: numeroDestino,
                    text: mensagem
                },
                {
                    headers: {
                        'token': this.token,
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (response.status === 200 || response.status === 201) {
                console.log(`[UazapiService] Mensagem enviada com sucesso para ${numeroDestino}`);
                return true;
            }
            return false;

        } catch (error: any) {
            console.error(`[UazapiService] Erro ao enviar mensagem para ${numeroDestino}:`, error.message);
            return false;
        }
    }
}
