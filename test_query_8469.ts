import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve('d:/e-deal/.env') });

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkPropostas() {
    console.log('Testando busca por cliente 8469...');

    const { data, error } = await supabase
        .from('propostas')
        .select('*')
        .eq('id_cliente', 8469)
        .limit(5);

    if (error) {
        console.error('❌ Erro Supabase:', error);
    } else {
        console.log(`✅ Resultado: Encontrado ${data?.length} registros.`);
        if (data?.length > 0) {
            console.log(JSON.stringify(data.map(d => ({
                id_int: d.id_int,
                cliente: d.cliente,
                valor: d.valor,
                status: d.status_interno
            })), null, 2));
        }
    }
}

checkPropostas();
