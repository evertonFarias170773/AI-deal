import { supabase } from '../config/supabase.js';

export class AuthService {
    /**
     * Tenta encontrar um cliente pelo número de WhatsApp.
     * Como os números no banco podem estar formatados ou sem DDI (55),
     * extraímos o DDD e o número para fazer uma busca flexível.
     * @param remoteJid Número de telefone recebido da UAZAPI (ex: 5551988887777)
     */
    static async autenticarPorWhatsApp(remoteJid: string): Promise<any | null> {
        if (!remoteJid) return null;

        try {
            // Limpa o número original deixando só os dígitos
            let numeroLimpo = remoteJid.replace(/\D/g, '');

            // Remove o prefixo 55 se existir (DDI) para facilitar a busca
            if (numeroLimpo.startsWith('55') && numeroLimpo.length >= 12) {
                numeroLimpo = numeroLimpo.substring(2);
            }

            // Separa em DDD e Número para fazer um ILIKE flexível
            // Ex: 51988887777 -> ddd = 51, numBase = 988887777 ou 88887777
            if (numeroLimpo.length < 10) return null; // Número inválido

            const ddd = numeroLimpo.substring(0, 2);
            const num = numeroLimpo.substring(2); // ex: 988887777 (com ou sem o 9 extra)

            // Cria um padrão ilike (ex: %51%988887777%) para ignorar espaços no meio
            const searchPattern = `%${ddd}%${num}%`;

            // Caso o número no banco não tenha o 9 na frente (ex: 51 8888-7777 enquanto o wpp manda 51 98888-7777)
            let searchPatternSemNove = searchPattern;
            if (num.length === 9 && num.startsWith('9')) {
                const numSemNove = num.substring(1);
                searchPatternSemNove = `%${ddd}%${numSemNove}%`;
            }

            console.log(`[AuthService] Buscando cliente para o Whats: ${numeroLimpo} (padrão: ${searchPattern})`);

            // Faz a query no banco procurando no whatsapp_1 ou whatsapp_2
            const { data, error } = await supabase
                .from('clientes')
                .select('id, id_cliente, nome, whatsapp_1, whatsapp_2, documento')
                .or(`whatsapp_1.ilike.${searchPattern},whatsapp_2.ilike.${searchPattern},whatsapp_1.ilike.${searchPatternSemNove},whatsapp_2.ilike.${searchPatternSemNove}`)
                .limit(1);

            if (error) {
                console.error('[AuthService] Erro ao consultar cliente por WhatsApp:', error.message);
                return null;
            }

            if (data && data.length > 0) {
                const cliente = data[0]!;
                console.log(`[AuthService] Cliente autenticado automaticamente: ID ${cliente.id_cliente} - ${cliente.nome}`);
                return cliente;
            }

            console.log(`[AuthService] Nenhum cliente encontrado para o número ${numeroLimpo}.`);
            return null;

        } catch (err: any) {
            console.error('[AuthService] Exceção na autenticação:', err);
            return null;
        }
    }

    /**
     * Tenta encontrar um cliente pelo CPF/CNPJ (documento).
     * @param documento CPF ou CNPJ digitado pelo cliente
     */
    static async autenticarPorDocumento(documento: string): Promise<any | null> {
        if (!documento) return null;

        try {
            // Limpa formatação mantendo apenas números (% para buscar como like no caso do banco estar sujo)
            const docLimpo = documento.replace(/\D/g, '');
            if (docLimpo.length < 11) return null; // Inválido

            const searchPattern = `%${docLimpo}%`;

            console.log(`[AuthService] Buscando cliente pelo Documento: ${docLimpo}`);

            const { data, error } = await supabase
                .from('clientes')
                .select('id, id_cliente, nome, whatsapp_1, whatsapp_2, documento')
                .ilike('documento', searchPattern)
                .limit(1);

            if (error) {
                console.error('[AuthService] Erro ao consultar cliente por Documento:', error.message);
                return null;
            }

            if (data && data.length > 0) {
                const cliente = data[0]!;
                console.log(`[AuthService] Cliente autenticado por CPF/CNPJ: ID ${cliente.id_cliente} - ${cliente.nome}`);
                return cliente;
            }

            return null;

        } catch (err: any) {
            console.error('[AuthService] Exceção na busca por documento:', err);
            return null;
        }
    }
}
