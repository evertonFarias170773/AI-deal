import { supabase } from '../config/supabase.js';

export class ClienteService {
    /**
     * Consulta se há créditos (ou saldo negativo) na view `vw_clientes_credito`
     */
    static async consultarCredito(id_cliente: number): Promise<any> {
        try {
            const { data, error } = await supabase
                .from('vw_clientes_credito')
                .select('*')
                .eq('id_cliente', id_cliente) // PROTEÇÃO DE SEGURANÇA
                .single();

            if (error) {
                // Supabase retorna erro se .single() não encontrar nada, o que pode ser normal (cliente sem crédito)
                console.log(`[ClienteService] Nenhum crédito encontrado para id_cliente ${id_cliente}`);
                return { mensagem: "Nenhum histórico financeiro extra encontrado para este cliente na E-deal." };
            }

            return data || { mensagem: "Sem créditos." };
        } catch (err: any) {
            console.error('[ClienteService] Exceção ao buscar crédito:', err);
            return { erro: "Falha técnica ao acessar sistema financeiro." };
        }
    }

    /**
     * Lista contatos do cliente na tabela `contatos`
     */
    static async listarContatos(id_cliente: number): Promise<any[]> {
        try {
            const { data, error } = await supabase
                .from('contatos')
                .select('nome_contato, cargo, whats, e_mail')
                .eq('id_cliente', id_cliente); // PROTEÇÃO DE SEGURANÇA

            if (error) {
                console.error(`[ClienteService] Erro listar contatos id_cliente ${id_cliente}:`, error.message);
                return [];
            }

            return data || [];
        } catch (err: any) {
            console.error('[ClienteService] Exceção ao listar contatos:', err);
            return [];
        }
    }

    /**
     * Lista endereços do cliente na tabela `enderecos`
     */
    static async listarEnderecos(id_cliente: number): Promise<any[]> {
        try {
            const { data, error } = await supabase
                .from('enderecos')
                .select('cep, endereco, numero, complemento, bairro, cidade, uf, tipo_endereco')
                .eq('id_cliente', id_cliente); // PROTEÇÃO DE SEGURANÇA

            if (error) {
                console.error(`[ClienteService] Erro listar endereços id_cliente ${id_cliente}:`, error.message);
                return [];
            }

            return data || [];
        } catch (err: any) {
            console.error('[ClienteService] Exceção ao listar endereços:', err);
            return [];
        }
    }
}
