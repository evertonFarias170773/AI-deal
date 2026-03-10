import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
if (!supabaseUrl || !supabaseKey) {
    throw new Error('As variáveis SUPABASE_URL e SUPABASE_ANON_KEY não foram definidas no .env');
}
// Cria o cliente Supabase com a chave anônima (Restrito ao que as RLS permitem)
// ou com a service role caso necessário, mas para o Agente, a chave anônima é mais segura.
export const supabase = createClient(supabaseUrl, supabaseKey);
//# sourceMappingURL=supabase.js.map