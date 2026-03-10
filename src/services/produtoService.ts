import { supabase } from '../config/supabase.js';

export class ProdutoService {
    /**
     * Busca os detalhes de produtos no banco de dados com base no nome ou id fornecido pela IA.
     */
    static async consultarCatalogoDeProdutos(termoBusca: string): Promise<any[]> {
        try {
            console.log(`[ProdutoService] Consultando produtos no banco com o termo: ${termoBusca}`);

            // Tenta buscar por ID caso a IA envie um número
            if (!isNaN(Number(termoBusca))) {
                const { data, error } = await supabase
                    .from('produtos')
                    .select('id, id_produto, nomeReal, formato, valorUnt, valorFixo, peso, prazo, descricao, nivelSeg, categoria, apelidos')
                    .eq('id_produto', Number(termoBusca))
                    .limit(5);

                if (!error && data && data.length > 0) return data;
            }

            // Busca por texto (nome ou apelido)
            const { data, error } = await supabase
                .from('produtos')
                .select('id, id_produto, nomeReal, formato, valorUnt, valorFixo, peso, prazo, descricao, nivelSeg, categoria, apelidos')
                .or(`nomeReal.ilike.%${termoBusca}%,apelidos.ilike.%${termoBusca}%`)
                .limit(5);

            if (error) {
                console.error(`[ProdutoService] Erro ao buscar produtos: ${error.message}`);
                return [];
            }

            return data || [];
        } catch (err: any) {
            console.error('[ProdutoService] Exceção:', err);
            return [];
        }
    }
}
