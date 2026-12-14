/**
 * WASI Electricidad: registro de solicitudes en Google Sheets.
 *
 * Las fórmulas se escriben en notación en inglés (comas): Apps Script las
 * traduce a la configuración regional de la hoja.
 *
 * Instalación (5 minutos, con la cuenta de Google del negocio):
 *   1. Crear una hoja de cálculo nueva: "WASI - Solicitudes".
 *   2. Extensiones > Apps Script. Pegar este archivo completo y guardar.
 *   3. Configuración del proyecto > Propiedades del script. Agregar:
 *        SECRET        una clave larga al azar (la misma que LEADS_WEBHOOK_SECRET del sitio)
 *        NOTIFY_EMAIL  correo que recibe el aviso de cada solicitud (opcional)
 *   4. Ejecutar la función `setup` una vez (pide permisos: aceptar).
 *   5. Implementar > Nueva implementación > Aplicación web.
 *        Ejecutar como: Yo.  Quién tiene acceso: Cualquier usuario.
 *      Copiar la URL que termina en /exec: es LEADS_WEBHOOK_URL del sitio.
 *
 * La URL es pública, pero sin la clave SECRET no escribe nada. La clave solo
 * la conoce el servidor del sitio; nunca llega al navegador.
 */

var SHEET = 'Solicitudes';
var SUMMARY = 'Resumen';
var HEADERS = ['Fecha', 'Código', 'Estado', 'Tipo', 'Nombre', 'Comunidad o sector', 'Otro teléfono',
  'Pedido / mensaje', 'Origen', 'Página de entrada', 'Página de la solicitud', 'Notas'];
var STATES = ['Nuevo', 'Cotizado', 'Vendido', 'Perdido'];

function doPost(e) {
  var props = PropertiesService.getScriptProperties();
  var data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return out_({ ok: false, error: 'json' });
  }
  if (!data || !props.getProperty('SECRET') || data.secret !== props.getProperty('SECRET')) {
    return out_({ ok: false, error: 'auth' });
  }
  var r = data.row || {};
  if (!/^WASI-[2-9A-HJKMNP-Z]{5}$/.test(String(r.code))) return out_({ ok: false, error: 'code' });

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = SpreadsheetApp.getActive().getSheetByName(SHEET);
    var row = ['', r.code, 'Nuevo', r.kind, r.name, r.community, r.phone,
      r.message, r.source, r.landing, r.page, ''].map(safe_);
    row[0] = new Date(r.receivedAt || Date.now());
    sh.appendRow(row);
  } finally {
    lock.releaseLock();
  }
  notify_(r, props.getProperty('NOTIFY_EMAIL'));
  return out_({ ok: true });
}

/** Ejecutar una vez: crea las pestañas, encabezados, estados y resumen. */
function setup() {
  var ss = SpreadsheetApp.getActive();
  ss.setSpreadsheetTimeZone('America/Guayaquil');
  var sh = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET, 0);
  sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold')
    .setBackground('#f2601c').setFontColor('#ffffff');
  sh.setFrozenRows(1);
  sh.getRange('A:A').setNumberFormat('dd/MM/yyyy HH:mm');
  sh.getRange('H:H').setWrap(true);
  sh.setColumnWidth(8, 360);

  var status = sh.getRange(2, 3, sh.getMaxRows() - 1, 1);
  status.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATES, true).build());
  var colors = { Nuevo: '#fde7dc', Cotizado: '#dbeafe', Vendido: '#d1fae5', Perdido: '#e5e7eb' };
  sh.setConditionalFormatRules(STATES.map(function (s) {
    return SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(s).setBackground(colors[s])
      .setRanges([status]).build();
  }));
  if (!sh.getFilter()) sh.getRange(1, 1, sh.getMaxRows(), HEADERS.length).createFilter();

  var sum = ss.getSheetByName(SUMMARY) || ss.insertSheet(SUMMARY);
  sum.clear();
  sum.getRange('A1').setValue('Resumen del mes').setFontWeight('bold').setFontSize(14);
  sum.getRange('A2').setValue('Mes (cambiar la fecha para ver otro):');
  sum.getRange('B2').setFormula('=EOMONTH(TODAY(),-1)+1').setNumberFormat('MMMM yyyy');
  sum.getRange('A4:B4').setValues([['Estado', 'Solicitudes']]).setFontWeight('bold');
  STATES.forEach(function (s, i) {
    sum.getRange(5 + i, 1).setValue(s);
    sum.getRange(5 + i, 2).setFormula('=COUNTIFS(' + SHEET + '!C:C,"' + s + '",' + SHEET + '!A:A,">="&$B$2,' +
      SHEET + '!A:A,"<"&EDATE($B$2,1))');
  });
  sum.getRange('A9').setValue('Total');
  sum.getRange('B9').setFormula('=SUM(B5:B8)').setFontWeight('bold');
  sum.getRange('A11').setValue('Por origen (todo el período)').setFontWeight('bold');
  sum.getRange('A12').setFormula('=QUERY(' + SHEET + '!A:L,"select I, count(B) where B is not null group by I label count(B) \'Solicitudes\'",1)');
  sum.getRange('D11').setValue('Por tipo (todo el período)').setFontWeight('bold');
  sum.getRange('D12').setFormula('=QUERY(' + SHEET + '!A:L,"select D, count(B) where B is not null group by D label count(B) \'Solicitudes\'",1)');
}

function notify_(r, email) {
  if (!email) return;
  var body = [
    'Nueva solicitud ' + r.code + ' (' + r.kind + ')',
    '',
    'Nombre: ' + r.name,
    'Comunidad o sector: ' + r.community,
    r.phone ? 'Otro teléfono: ' + r.phone : '',
    'Origen: ' + r.source,
    '',
    r.message,
    '',
    'El cliente debería escribir por WhatsApp con el código ' + r.code + '.',
    'Planilla: ' + SpreadsheetApp.getActive().getUrl(),
  ].join('\n');
  MailApp.sendEmail({ to: email, subject: 'WASI: nueva solicitud ' + r.code + ' · ' + r.kind, body: body });
}

/** Un texto que empieza con = + - @ se guarda como texto, no como fórmula. */
function safe_(v) {
  if (typeof v !== 'string') return v;
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
