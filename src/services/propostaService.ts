import { supabase } from '../config/supabase.js';

/**
 * Serviço de Propostas Exclusivamente de LEITURA (Read-Only)
 * Cumpre a regra de proteção do Supabase. A IA NÃO PODERÁ deletar, 
 * atualizar ou inserir dados usando este serviço, mantendo a integridade do ERP.
 */

// Interface básica para digitação de resposta
export interface Proposta {
    id: string;
    clienteNome: string;
    status: string;
    valorTotal: number;
    data: string;
    // Campos mapeados da vw_proposta_completa
}

export class PropostaService {

    /**
     * Busca os detalhes completos de uma proposta, incluindo itens e financeiro,
     * garantindo que ela pertença ao cliente autenticado.
     */
    static async buscarPropostaPorId(id_int: number, id_cliente_auth: number): Promise<any | null> {
        try {
            // 1. Busca os dados focais da proposta (Validação de Segurança Integrada)
            const { data: propostaData, error: propostaError } = await supabase
                .from('propostas')
                .select('id_int, data:created_at, status_interno, valor, frete_escolhido, vendedor, id_cliente')
                .eq('id_int', id_int)
                .eq('id_cliente', id_cliente_auth) // PROTEÇÃO SUPREMA: Filtra apenas do cliente autenticado
                .single();

            if (propostaError || !propostaData) {
                console.error(`[PropostaService] Proposta ${id_int} não encontrada ou acesso negado para cliente ${id_cliente_auth}`);
                return { erro: "Acesso Negado ou Proposta Inexistente para o seu perfil." };
            }

            // 2. Busca os produtos dessa proposta
            const { data: produtosData } = await supabase
                .from('produtos_proposta')
                .select('nome_produto, modelo_descri, valor_unt, qtd, valor_sub_total')
                .eq('id_int', id_int);

            // 3. Busca o histórico financeiro v2
            const { data: pagamentosData } = await supabase
                .from('pagamentos_v2')
                .select('id_pagamento, valor, status, tipo_cobranca, is_avulso, vencimento, paid_at')
                .eq('id_int', id_int);

            // Monta o mega pacote limpo para a Inteligência Artificial não se confundir
            return {
                cabecalho: propostaData,
                produtos_inclusos: produtosData || [],
                historico_pagamentos: pagamentosData || []
            };

        } catch (err: any) {
            console.error('[PropostaService] Exceção ao buscar pacote completo proposta:', err);
            return { erro: "Falha ao montar pacote de detalhes da proposta." };
        }
    }

    /**
     * Lista um resumo das últimas propostas de um cliente específico buscando por ID do Cliente
     */
    static async listarPropostasPorCliente(id_cliente: number, filtro_status?: string): Promise<any[]> {
        try {
            let query = supabase
                .from('propostas')
                .select('id_int, data:created_at, status_interno, valor, frete_escolhido')
                .eq('id_cliente', id_cliente)
                .order('created_at', { ascending: false });

            if (filtro_status) {
                // Se a IA pedir um status específico, filtramos direto no banco
                query = query.eq('status_interno', filtro_status);
            }

            // Aumentei o limite para 30 para trazer um histórico maior (importante para usuários recorrentes)
            query = query.limit(30);

            const { data, error } = await query;

            if (error) {
                console.error(`[PropostaService] Erro listar propostas do id_cliente ${id_cliente}:`, error.message);
                return [];
            }

            return data || [];
        } catch (err: any) {
            console.error('[PropostaService] Exceção ao listar propostas:', err);
            return [];
        }
    }
}
