import * as dotenv from 'dotenv';
import { OpenAIService } from './src/services/openaiService.js';
dotenv.config();

async function run() {
  const result = await OpenAIService.processarMensagem('quanto custa o Ingresso UP BOX?', '5551988887777');
  console.log("RESULTADO FINAL 1:");
  console.log(result);
  
  const result2 = await OpenAIService.processarMensagem('me da um orçamento do Ingresso UP BOX', '5551988887777');
  console.log("RESULTADO FINAL 2:");
  console.log(result2);

}
run();
