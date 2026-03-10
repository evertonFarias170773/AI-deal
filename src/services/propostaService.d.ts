/**
 * Serviço de Propostas Exclusivamente de LEITURA (Read-Only)
 * Cumpre a regra de proteção do Supabase. A IA NÃO PODERÁ deletar,
 * atualizar ou inserir dados usando este serviço, mantendo a integridade do ERP.
 */
export interface Proposta {
    id: string;
    clienteNome: string;
    status: string;
    valorTotal: number;
    data: string;
}
export declare class PropostaService {
    /**
     * Busca os detalhes completos de uma proposta pela View `vw_proposta_completa`
     */
    static buscarPropostaPorId(propostaId: string): Promise<any | null>;
    /**
     * Lista as últimas propostas de um cliente específico (Ex: buscando por telefone ou email/CPF)
     */
    static listarPropostasPorCliente(telefoneOuCPF: string): Promise<any[]>;
}
//# sourceMappingURL=propostaService.d.ts.map