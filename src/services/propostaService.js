import { supabase } from '../config/supabase.js';
export class PropostaService {
    /**
     * Busca os detalhes completos de uma proposta pela View `vw_proposta_completa`
     */
    static async buscarPropostaPorId(propostaId) {
        try {
            // Regra de Ouro: Utilizamos APENAS a view para leitura e método .select()
            const { data, error } = await supabase
                .from('vw_proposta_completa')
                .select('*')
                .eq('id', propostaId) // Pode ajustar de acordo com o nome da chave primária da view
                .single();
            if (error) {
                console.error(`[PropostaService] Erro ao buscar proposta ${propostaId}:`, error.message);
                return null; // É melhor retornar null no fluxo da IA do que quebrar a aplicação
            }
            return data;
        }
        catch (err) {
            console.error('[PropostaService] Exceção ao buscar proposta:', err);
            return null;
        }
    }
    /**
     * Lista as últimas propostas de um cliente específico (Ex: buscando por telefone ou email/CPF)
     */
    static async listarPropostasPorCliente(telefoneOuCPF) {
        try {
            const { data, error } = await supabase
                .from('vw_proposta_completa')
                .select('*')
                // Exemplo: filtrando por telefone de contato. Atualizar os campos quando soubermos a coluna exata.
                .or(`telefone.ilike.%${telefoneOuCPF}%,cpf.eq.${telefoneOuCPF}`)
                .order('created_at', { ascending: false })
                .limit(5);
            if (error) {
                console.error(`[PropostaService] Erro listar propostas do cliente ${telefoneOuCPF}:`, error.message);
                return [];
            }
            return data || [];
        }
        catch (err) {
            console.error('[PropostaService] Exceção ao listar propostas:', err);
            return [];
        }
    }
}
//# sourceMappingURL=propostaService.js.map