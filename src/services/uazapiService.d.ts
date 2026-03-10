/**
 * Uazapi Service
 * Serviço destinado a escutar e responder mensagens do WhatsApp via Uazapi.
 */
export declare class UazapiService {
    private apiUrl;
    private token;
    private instanceId;
    constructor();
    /**
     * Envia uma mensagem de texto simples
     */
    enviarMensagem(numeroDestino: string, mensagem: string): Promise<boolean>;
}
//# sourceMappingURL=uazapiService.d.ts.map