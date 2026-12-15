/*************************************************************
 * CRM LAGOOA — SERVIDOR (Google Apps Script)
 * -----------------------------------------------------------
 * Este código é a ponte entre o aplicativo web e a planilha
 * "RASCUNHO - CRM Lagooa - revisão SDR (não é a oficial)".
 * Ele lê e escreve na aba "Controle de Leads e Clientes"
 * (cabeçalho na linha 6, dados a partir da linha 7).
 *
 * Os códigos de acesso ficam guardados nas Propriedades do
 * script (servidor) — NUNCA na página do aplicativo.
 *
 * COMO INSTALAR (uma única vez):
 * 1) Abra a planilha do CRM no Google Sheets.
 * 2) Menu Extensões → Apps Script.
 * 3) Apague o conteúdo do arquivo Código.gs e cole TODO este
 *    arquivo no lugar.
 * 4) No topo deste código, na função configurarCodigos(),
 *    troque os dois textos entre aspas pelos códigos reais
 *    (o de administrador e o de funcionário) e clique em
 *    Executar ▶ (autorize o acesso quando o Google pedir).
 * 5) Clique em Implantar → Nova implantação → tipo
 *    "App da Web". Em "Executar como" escolha "Eu" e em
 *    "Quem pode acessar" escolha "Qualquer pessoa".
 * 6) Copie o endereço (URL) do app da Web gerado e cole esse
 *    endereço na tela inicial do aplicativo CRM Lagooa Web,
 *    em "Conectar à planilha".
 *
 * Pronto: o aplicativo passa a ler e gravar na planilha em
 * tempo real para todos que fizerem login.
 *************************************************************/

var PLANILHA_ID = 'COLE_AQUI_O_ID_DA_SUA_PLANILHA';
var ABA = 'Controle de Leads e Clientes';
var LINHA_CABECALHO = 6;   // linha dos títulos das colunas
var PRIMEIRA_LINHA = 7;    // primeira linha de dados
var TOTAL_COLUNAS = 20;    // A até T

// Colunas (1 = A): 1 Data, 2 Empresa, 3 Contato/Cargo, 4 Canal,
// 5 Telefone, 6 E-mail, 7 Etapa, 8 Valor, 9 Histórico,
// 10 Próxima Ação, 11 Data do Retorno, 12 LinkedIn, 13 Vaga,
// 14 Status Convite, 15 Status Mensagem, 16 Alerta,
// 17 Empresa grande?, 18 Cadastrado por, 19 Plano, 20 Fundador

/* Rode esta função UMA VEZ para gravar os códigos de acesso
   nas propriedades do servidor. Depois de rodar, pode apagar
   os códigos daqui — eles ficam guardados no servidor. */
function configurarCodigos() {
  PropertiesService.getScriptProperties().setProperties({
    'CODIGO_ADMIN': 'TROQUE_PELO_CODIGO_DA_ADMINISTRACAO',
    'CODIGO_EQUIPE': 'TROQUE_PELO_CODIGO_DOS_FUNCIONARIOS'
  });
}

/* ------------------------- utilidades ------------------------- */

function aba() {
  return SpreadsheetApp.openById(PLANILHA_ID).getSheetByName(ABA);
}

function texto(v) {
  if (v === null || v === undefined) return '';
  if (v instanceof Date) {
    return Utilities.formatDate(v, 'America/Sao_Paulo', 'dd/MM/yyyy');
  }
  return String(v);
}

function papelDoCodigo(codigo) {
  if (!codigo) return '';
  var props = PropertiesService.getScriptProperties();
  if (codigo === props.getProperty('CODIGO_ADMIN')) return 'admin';
  if (codigo === props.getProperty('CODIGO_EQUIPE')) return 'equipe';
  return '';
}

function linhaParaLead(linhaPlanilha, r) {
  return {
    id: linhaPlanilha,
    dataCadastro: texto(r[0]),
    empresa: texto(r[1]),
    contato: texto(r[2]),
    canal: texto(r[3]),
    telefone: texto(r[4]),
    email: texto(r[5]),
    etapa: texto(r[6]),
    valor: texto(r[7]),
    historico: texto(r[8]),
    proximaAcao: texto(r[9]),
    dataRetorno: texto(r[10]),
    linkedin: texto(r[11]),
    vaga: texto(r[12]),
    statusConvite: texto(r[13]),
    statusMensagem: texto(r[14]),
    empresaGrande: texto(r[16]),
    cadastradoPor: texto(r[17]),
    plano: texto(r[18]),
    fundador: texto(r[19]) === 'Sim'
  };
}

function lerTodos() {
  var sh = aba();
  var ultima = sh.getLastRow();
  if (ultima < PRIMEIRA_LINHA) return [];
  var valores = sh.getRange(PRIMEIRA_LINHA, 1, ultima - PRIMEIRA_LINHA + 1, TOTAL_COLUNAS).getValues();
  var leads = [];
  for (var i = 0; i < valores.length; i++) {
    var r = valores[i];
    if (!texto(r[1]) && !texto(r[2])) continue; // linha vazia
    leads.push(linhaParaLead(PRIMEIRA_LINHA + i, r));
  }
  return leads;
}

function mesmoNome(a, b) {
  return texto(a).trim().toLowerCase() === texto(b).trim().toLowerCase();
}

function leadParaLinha(lead, cadastradoPor) {
  return [[
    texto(lead.dataCadastro), texto(lead.empresa), texto(lead.contato),
    texto(lead.canal), texto(lead.telefone), texto(lead.email),
    texto(lead.etapa), texto(lead.valor), texto(lead.historico),
    texto(lead.proximaAcao), texto(lead.dataRetorno), texto(lead.linkedin),
    texto(lead.vaga), texto(lead.statusConvite), texto(lead.statusMensagem),
    '', texto(lead.empresaGrande), texto(cadastradoPor),
    texto(lead.plano), lead.fundador ? 'Sim' : ''
  ]];
}

/* --------------------------- ações ---------------------------- */

function acaoLogin(d) {
  var papel = papelDoCodigo(d.codigo);
  if (!papel) return { ok: false, erro: 'Código de acesso inválido.' };
  if (papel === 'equipe' && !texto(d.nome).trim()) {
    return { ok: false, erro: 'Digite o seu nome para entrar.' };
  }
  return { ok: true, papel: papel, nome: texto(d.nome).trim() };
}

function acaoListar(d, papel) {
  var leads = lerTodos();
  if (papel === 'equipe') {
    var nome = texto(d.nome).trim();
    leads = leads.filter(function (l) { return mesmoNome(l.cadastradoPor, nome); });
  }
  return { ok: true, leads: leads };
}

function acaoSalvar(d, papel) {
  var sh = aba();
  var lead = d.lead || {};
  if (!texto(lead.empresa).trim() && !texto(lead.contato).trim()) {
    return { ok: false, erro: 'Informe pelo menos a empresa ou o contato.' };
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (lead.id) {
      var linha = Number(lead.id);
      var atual = sh.getRange(linha, 1, 1, TOTAL_COLUNAS).getValues()[0];
      var dono = texto(atual[17]);
      if (papel === 'equipe' && !mesmoNome(dono, d.nome)) {
        return { ok: false, erro: 'Você só pode editar os leads que você cadastrou.' };
      }
      var donoFinal = papel === 'equipe' ? texto(d.nome).trim() : dono;
      sh.getRange(linha, 1, 1, TOTAL_COLUNAS)
        .setValues(leadParaLinha(lead, donoFinal));
      return { ok: true, id: linha };
    }
    if (!texto(lead.dataCadastro)) {
      lead.dataCadastro = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy');
    }
    var donoNovo = papel === 'equipe' ? texto(d.nome).trim() : '';
    var destino = Math.max(sh.getLastRow() + 1, PRIMEIRA_LINHA);
    sh.getRange(destino, 1, 1, TOTAL_COLUNAS)
      .setValues(leadParaLinha(lead, donoNovo));
    return { ok: true, id: destino };
  } finally {
    lock.releaseLock();
  }
}

function acaoExcluir(d, papel) {
  var sh = aba();
  var linha = Number(d.id);
  if (!linha || linha < PRIMEIRA_LINHA) return { ok: false, erro: 'Lead inválido.' };
  var atual = sh.getRange(linha, 1, 1, TOTAL_COLUNAS).getValues()[0];
  if (papel === 'equipe' && !mesmoNome(texto(atual[17]), d.nome)) {
    return { ok: false, erro: 'Você só pode excluir os leads que você cadastrou.' };
  }
  sh.deleteRow(linha);
  return { ok: true };
}

/* --------------------------- entrada -------------------------- */

function responder(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents || '{}');
    if (d.acao === 'login') return responder(acaoLogin(d));
    var papel = papelDoCodigo(d.codigo);
    if (!papel) return responder({ ok: false, erro: 'Sessão inválida. Entre novamente.' });
    if (papel === 'equipe' && !texto(d.nome).trim()) {
      return responder({ ok: false, erro: 'Sessão inválida. Entre novamente.' });
    }
    if (d.acao === 'listar') return responder(acaoListar(d, papel));
    if (d.acao === 'salvar') return responder(acaoSalvar(d, papel));
    if (d.acao === 'excluir') return responder(acaoExcluir(d, papel));
    return responder({ ok: false, erro: 'Ação desconhecida.' });
  } catch (err) {
    return responder({ ok: false, erro: 'Erro no servidor: ' + err.message });
  }
}

function doGet() {
  return responder({ ok: true, servico: 'CRM Lagooa — servidor ativo' });
}
