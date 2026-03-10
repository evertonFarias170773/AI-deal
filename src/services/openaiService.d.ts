export declare class OpenAIService {
    /**
     * Processa a mensagem do usuário, verifica se precisa chamar ferramentas (consultar banco)
     * e retorna a resposta final em texto para enviar ao WhatsApp.
     */
    static processarMensagem(mensagemUsuario: string, remoteJid: string): Promise<string>;
}
//# sourceMappingURL=openaiService.d.ts.map