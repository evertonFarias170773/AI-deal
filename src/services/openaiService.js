import OpenAI from 'openai';
import dotenv from 'dotenv';
import { PropostaService } from './propostaService.js';
dotenv.config();
// Inicializa o cliente OpenAI
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});
// AQUI VOCÊ COLOCARÁ O SEU "PROMPT DO FF"
const SYSTEM_PROMPT = `Você é um assistente virtual do ERP e-deal. 
Sua função é atender clientes de forma educada e prestativa via WhatsApp.
Você tem acesso a consultar orçamentos e propostas no sistema do cliente.
Se o cliente perguntar sobre uma proposta, peça o CPF, e-mail ou telefone para consultar.
Responda sempre de forma concisa (lembre-se que é o WhatsApp) e amigável.`;
export class OpenAIService {
    /**
     * Processa a mensagem do usuário, verifica se precisa chamar ferramentas (consultar banco)
     * e retorna a resposta final em texto para enviar ao WhatsApp.
     */
    static async processarMensagem(mensagemUsuario, remoteJid) {
        try {
            console.log(`[OpenAIService] Processando mensagem do ${remoteJid}...`);
            const response = await openai.chat.completions.create({
                model: 'gpt-4o-mini', // Usando modelo mais rápido/barato, mude para gpt-4o se precisar de mais complexidade
                messages: [
                    { role: 'system', content: SYSTEM_PROMPT },
                    // TODO: Para ter memória de curto prazo, deve-se salvar as mensagens anteriores. 
                    // Por enquanto, enviaremos apenas a atual + contexto da UAZAPI (número).
                    { role: 'user', content: `Usuário WhatsApp (${remoteJid}) diz: ${mensagemUsuario}` }
                ],
                tools: [
                    {
                        type: "function",
                        function: {
                            name: "buscar_propostas_cliente",
                            description: "Busca as propostas ou orçamentos recentes de um cliente usando CPF, CNPJ, Email ou Telefone.",
                            parameters: {
                                type: "object",
                                properties: {
                                    busca: {
                                        type: "string",
                                        description: "O dado fornecido pelo cliente para localizar sua proposta (ex: 11999999999, 12345678909, cliente@email.com)",
                                    },
                                },
                                required: ["busca"],
                            },
                        }
                    },
                    {
                        type: "function",
                        function: {
                            name: "detalhar_proposta_id",
                            description: "Busca os detalhes completos de uma proposta específica a partir do seu ID numérico/UUID.",
                            parameters: {
                                type: "object",
                                properties: {
                                    id_proposta: {
                                        type: "string",
                                        description: "O ID da proposta gerada no sistema.",
                                    },
                                },
                                required: ["id_proposta"],
                            },
                        }
                    }
                ],
                tool_choice: "auto",
            });
            const message = response.choices[0]?.message;
            if (!message)
                return "Erro ao obter resposta da inteligência artificial.";
            // 1. A IA decidiu que precisa chamar o Supabase (Tool Call)?
            if (message.tool_calls && message.tool_calls.length > 0) {
                // Preparando para devolver os dados para a IA
                const messagesParaIA = [
                    { role: 'system', content: SYSTEM_PROMPT },
                    { role: 'user', content: `Usuário WhatsApp (${remoteJid}) diz: ${mensagemUsuario}` },
                    message // a mensagem da IA pedindo a ferramenta
                ];
                // 2. Executar as funções que a IA pediu
                for (const toolCall of message.tool_calls) {
                    if (toolCall.type !== 'function')
                        continue;
                    const functionName = toolCall.function.name;
                    const argsString = toolCall.function.arguments;
                    const args = JSON.parse(argsString);
                    let resultadoFerramenta = "";
                    console.log(`[OpenAIService] IA solicitou executar a função: ${functionName}`, args);
                    if (functionName === 'buscar_propostas_cliente') {
                        // Chamada SEGURA ao PropostaService
                        const propostas = await PropostaService.listarPropostasPorCliente(args.busca);
                        resultadoFerramenta = JSON.stringify(propostas);
                    }
                    else if (functionName === 'detalhar_proposta_id') {
                        // Chamada SEGURA ao PropostaService
                        const propostaDetail = await PropostaService.buscarPropostaPorId(args.id_proposta);
                        resultadoFerramenta = JSON.stringify(propostaDetail);
                    }
                    // Anexando a resposta do Supabase no formato que a OpenAI exige
                    messagesParaIA.push({
                        tool_call_id: toolCall.id,
                        role: "tool",
                        name: functionName,
                        content: resultadoFerramenta || "Nenhum dado encontrado para esta busca.",
                    });
                }
                // 3. Fazer SEGUNDA chamada à OpenAI com os dados do banco para ela formular a resposta final
                console.log(`[OpenAIService] Retornando dados do Supabase para a IA ler...`);
                const secondResponse = await openai.chat.completions.create({
                    model: 'gpt-4o-mini',
                    messages: messagesParaIA
                });
                return secondResponse.choices[0]?.message?.content || "Desculpe, não consegui elaborar a resposta com os dados.";
            }
            // 1.B A IA NÃO usou ferramentas e respondeu diretamente (Bate-papo normal)
            return message.content || "Não consegui processar o que você disse.";
        }
        catch (error) {
            console.error("[OpenAIService] Erro:", error.message);
            return "Estou passando por instabilidades no momento e não pude consultar o sistema. Tente mais tarde!";
        }
    }
}
//# sourceMappingURL=openaiService.js.map