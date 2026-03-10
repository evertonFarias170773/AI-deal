import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve('d:/e-deal/.env') });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials in .env');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
    console.log(`Testing connection to: ${supabaseUrl}`);
    try {
        // Tenta buscar no máximo 1 registro da tb_produtos (ou qualquer outra tabela que você saiba que existe e seja pública ou acessível).
        // Se a tabela não existir ou não tiver permissão, vai dar um erro ou retornar vazio, mas a conexão em si foi feita se autenticar.
        const { data, error } = await supabase.from('produtos').select('*').limit(1);

        if (error) {
            console.error('Conexão estabelecida, mas erro na consulta (pode ser RLs ou tabela inexistente):', error.message);
        } else {
            console.log('✅ Conexão ao Supabase clone testada com sucesso!');
            console.log('Sample Data:', data);
        }
    } catch (e: any) {
        console.error('Erro ao conectar ao Supabase:', e.message);
    }
}

testConnection();
