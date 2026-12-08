// Empacota o robô para o Apps Script: um único Codigo.js + funções globais que o Google chama pelo nome.
import { build } from 'esbuild';
import { appendFileSync, copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const aqui = (caminho) => fileURLToPath(new URL(caminho, import.meta.url));
// Instalação de uso único da conta de serviço do Firebase: FCM_CONTA_ARQUIVO=<caminho do .json> node robo/publicar.mjs
const arquivoConta = process.env.FCM_CONTA_ARQUIVO;
const contaEmbutida = arquivoConta ? (({ project_id, client_email, private_key }) => JSON.stringify({ project_id, client_email, private_key }))(JSON.parse(readFileSync(arquivoConta, 'utf8'))) : '';
// Recados extras com hora marcada: RECADOS_EXTRAS=2026-10-23T17:00:00[,…] node robo/publicar.mjs (o robô guarda e manda cada um uma vez).
const recadosExtras = (process.env.RECADOS_EXTRAS ?? '').split(',').map((s) => s.trim()).filter((s) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(s));
// Acertos de uma vez só no banco: ACERTOS='[{"id":"…","ajuste":{"data":"AAAA-MM-DD","minutos":-60,"motivo":"…"}}]' node robo/publicar.mjs.
// Os dados vão só no robô publicado, nunca no repositório; o robô aplica cada um (pelo id) uma única vez.
const acertos = process.env.ACERTOS ? JSON.stringify(JSON.parse(process.env.ACERTOS)) : '';
const implantacao = existsSync(aqui('./.implantacao.json')) ? JSON.parse(readFileSync(aqui('./.implantacao.json'), 'utf8')) : {};

mkdirSync(aqui('./dist'), { recursive: true });
await build({
  entryPoints: [aqui('./src/principal.ts')],
  outfile: aqui('./dist/Codigo.js'),
  bundle: true,
  format: 'iife',
  globalName: 'PontoCerto',
  target: 'es2019',
  charset: 'utf8',
  legalComments: 'none',
  define: {
    __URL_ROBO__: JSON.stringify(implantacao.url ?? ''),
    __URL_APP__: JSON.stringify('https://jefersonsantosjr.github.io/ponto-certo/'),
    __FCM_CONTA_EMBUTIDA__: JSON.stringify(contaEmbutida),
    __RECADOS_EXTRAS__: JSON.stringify(recadosExtras.length ? JSON.stringify(recadosExtras) : ''),
    __ACERTOS__: JSON.stringify(acertos),
  },
});

const globais = ['doGet', 'doPost', 'onOpen', 'configurar', 'tick', 'vigia', 'checkupDiario', 'menuLinkDona', 'menuLinkLeitura', 'menuSincronizar', 'menuInicioBanco', 'menuAjusteBanco', 'menuCancelarAjuste', 'menuNotificacoes', 'salvarContaServico', 'menuRecado'];
appendFileSync(aqui('./dist/Codigo.js'), '\n' + globais.map((n) => `function ${n}(e) { return PontoCerto.${n}(e); }`).join('\n') + '\n');
copyFileSync(aqui('./appsscript.json'), aqui('./dist/appsscript.json'));
console.log(`robo/dist pronto${implantacao.url ? ' (com URL da implantação)' : ' (sem URL da implantação ainda)'}${contaEmbutida ? ' + CONTA FIREBASE EMBUTIDA (uso único)' : ''}${recadosExtras.length ? ` + recados extras: ${recadosExtras.join(', ')}` : ''}${acertos ? ` + ${JSON.parse(acertos).length} acerto(s) do banco` : ''}`);
