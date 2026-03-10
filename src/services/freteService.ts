import axios from 'axios';

export class FreteService {
    /**
     * Calcula o frete usando a API (n8n webhook)
     * @param cepDestino CEP de destino do cliente
     * @param pesoGramas Peso total do pedido em gramas
     * @param valorTotal Valor total do pedido em Reais (para Azul)
     */
    static async calcularFrete(cepDestino: string, pesoGramas: number, valorTotal: number): Promise<any> {
        try {
            // Remove qualquer formatação do CEP (ex: 96810-400 -> 96810400)
            const cepLimpo = cepDestino.replace(/\D/g, '');
            const pesoKg = pesoGramas / 1000;

            console.log(`[FreteService] Calculando Fretes para o CEP ${cepLimpo} (Peso: ${pesoGramas}g / ${pesoKg}kg, Valor: R$${valorTotal})`);

            const urlSedex = 'https://10074.hostoo.net.br/webhook/e-deal-correio';
            const urlAzul = 'https://10074.hostoo.net.br/webhook/e-deal-cotacao-azul';

            const payloadSedex = { cep: cepLimpo, peso: pesoGramas };
            const payloadAzul = { CEPDestino: cepLimpo, ValorTotal: valorTotal, Peso: pesoKg };

            // Executa ambas as requisições em paralelo
            const [resSedex, resAzul] = await Promise.allSettled([
                axios.post(urlSedex, payloadSedex, { timeout: 15000 }),
                axios.post(urlAzul, payloadAzul, { timeout: 15000 })
            ]);

            const resultadoRetorno: any = { SEDEX: null, AZUL: null };

            if (resSedex.status === 'fulfilled') {
                resultadoRetorno.SEDEX = resSedex.value.data;
            } else {
                console.error('[FreteService] Erro SEDEX:', resSedex.reason?.message);
            }

            if (resAzul.status === 'fulfilled') {
                resultadoRetorno.AZUL = resAzul.value.data;
            } else {
                console.error('[FreteService] Erro AZUL:', resAzul.reason?.message);
            }

            return resultadoRetorno;

        } catch (error: any) {
            console.error('[FreteService] Erro ao consultar Frete:', error.message);
            if (error.response && error.response.status === 404) {
                return { erro: "Webhook n8n inativo ou aguardando execução manual (modo teste)." };
            }
            return { erro: "Infelizmente os servidores dos Correios ou da nossa API estão instáveis no momento." };
        }
    }
}
