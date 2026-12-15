// Apps Script da planilha "BKP - Simulações Precificação MRAF"
// Cole este código em Extensões > Apps Script e implante como App da Web.
// A senha da equipe fica em Configurações do projeto > Propriedades do script, com o nome SENHA.
const ABA = 'Simulações';
const CAB = ['ID', 'Nome', 'Salva em', 'Preço R$/m²', 'Produção m²/mês', 'Custo R$/m²', 'Margem R$/m²',
  'Margem %', 'Lucro no mês R$', 'Meta %', 'Meta', 'Dados (não editar)'];

function aba_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(ABA);
  if (!sh) {
    sh = ss.insertSheet(ABA, 0);
    sh.appendRow(CAB);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, CAB.length).setFontWeight('bold').setBackground('#F3F4F6');
    sh.setColumnWidth(2, 260);
    sh.setColumnWidth(12, 120);
    const pad = ss.getSheetByName('Página1') || ss.getSheetByName('Sheet1');
    if (pad && pad.getLastRow() === 0) ss.deleteSheet(pad);
  }
  return sh;
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return out_({ ok: true, msg: 'Precificação MRAF — conexão ativa' });
}

function doPost(e) {
  let r;
  try { r = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, erro: 'pedido inválido' }); }
  const SENHA = PropertiesService.getScriptProperties().getProperty('SENHA');
  if (!SENHA) return out_({ ok: false, erro: 'senha ainda não cadastrada no script (propriedade SENHA)' });
  if (String(r.senha) !== SENHA) return out_({ ok: false, erro: 'senha' });

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sh = aba_();

    if (r.acao === 'listar') {
      const v = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, CAB.length).getValues() : [];
      const sims = [];
      v.forEach(x => {
        if (!x[0]) return;
        let S = null;
        try { S = JSON.parse(x[11]); } catch (err) { return; }
        sims.push({ id: String(x[0]), nome: String(x[1]), d: x[2] instanceof Date ? x[2].toISOString() : String(x[2]), S: S });
      });
      return out_({ ok: true, sims: sims });
    }

    if (r.acao === 'salvar') {
      const s = r.sim, k = s.k || {};
      sh.appendRow([s.id, s.nome, new Date(s.d), k.preco, k.prod, k.custo, k.mg, k.pct, k.lucro,
        (k.meta || 0) / 100, k.ok ? 'Atingida' : 'Abaixo', JSON.stringify(s.S)]);
      const n = sh.getLastRow();
      sh.getRange(n, 3).setNumberFormat('dd/MM/yyyy HH:mm');
      sh.getRange(n, 4).setNumberFormat('#,##0.00');
      sh.getRange(n, 5).setNumberFormat('#,##0');
      sh.getRange(n, 6, 1, 2).setNumberFormat('#,##0.00');
      sh.getRange(n, 8).setNumberFormat('0.0%');
      sh.getRange(n, 9).setNumberFormat('#,##0');
      sh.getRange(n, 10).setNumberFormat('0%');
      return out_({ ok: true });
    }

    if (r.acao === 'excluir') {
      const ids = sh.getRange(1, 1, sh.getLastRow(), 1).getValues().map(x => String(x[0]));
      const i = ids.indexOf(String(r.id));
      if (i > 0) sh.deleteRow(i + 1);
      return out_({ ok: true });
    }

    return out_({ ok: false, erro: 'ação desconhecida' });
  } finally {
    lock.releaseLock();
  }
}
