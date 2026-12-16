/**
 * WASI Electricidad: datos de ElectroFlow y de la captación web en Google Sheets.
 *
 * Este script es una API de tablas sencilla y protegida por clave. Las reglas
 * del negocio (estados, clientes repetidos, validaciones) viven en el sitio
 * (src/lib/electroflow/domain.ts); las columnas, en src/lib/electroflow/store/sheets.ts.
 * El sitio crea las pestañas la primera vez que se conecta: no hace falta armarlas a mano.
 *
 * Instalación (5 minutos, con la cuenta de Google del negocio):
 *   1. Crear una hoja de cálculo nueva: "WASI - ElectroFlow".
 *   2. Extensiones > Apps Script. Pegar este archivo completo y guardar.
 *   3. Configuración del proyecto > Propiedades del script. Agregar:
 *        SECRET        una clave larga al azar (la misma que LEADS_WEBHOOK_SECRET del sitio)
 *        NOTIFY_EMAIL  correo que recibe el aviso de cada solicitud web (opcional)
 *        PANEL_URL     dirección del panel, para el enlace del aviso (opcional), p. ej. https://dominio/panel
 *   4. Ejecutar la función `instalar` una vez (pide permisos: aceptar).
 *   5. Implementar > Nueva implementación > Aplicación web.
 *        Ejecutar como: Yo.  Quién tiene acceso: Cualquier usuario.
 *      Copiar la URL que termina en /exec: es LEADS_WEBHOOK_URL del sitio.
 *
 * Pestaña Config (la crea el script): además de los correlativos (ultimo_CLI…),
 * el dueño puede agregar filas Clave / Valor para ajustar el panel:
 *   iva_pct 15 · validez_dias 15 · dias_seguimiento 3 · condiciones (texto de la cotización)
 *
 * La URL es pública, pero sin la clave SECRET no lee ni escribe nada. La clave
 * solo la conoce el servidor del sitio; nunca llega al navegador.
 *
 * Acciones (POST con JSON { secret, action, ... }):
 *   schema  { sheets: { Hoja: [{ titulo, fecha, lista }] } }  crea pestañas y encabezados que falten
 *   read    { sheets: [Hoja] }                     → { Hoja: [fila] }
 *   find    { sheet, column, values: [] }          → [fila] cuyo valor en column está en values
 *   insert  { sheet, row, key? }                   agrega; con key, falla si ya existe
 *   update  { sheet, row, key }                    reemplaza la fila con ese key; falla si no existe
 *   replace { sheet, column, value, rows: [] }     borra las filas con ese valor en column y agrega rows
 *                                                  (los ítems de una cotización)
 *   next    { key }                                siguiente número correlativo (CLI, SEG, COT2026 → 1, 2, 3…)
 *   notify  { code, kind, name, community, phone, message, source }  correo al dueño
 * Las filas son objetos { "Título de columna": valor }. Las fechas viajan como texto ISO.
 */

var CONFIG = 'Config';
var MAX_FIND = 500;

function doPost(e) {
  var props = PropertiesService.getScriptProperties();
  var data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return out_({ ok: false, error: 'json' });
  }
  var secret = props.getProperty('SECRET');
  if (!data || !secret || data.secret !== secret) return out_({ ok: false, error: 'auth' });

  try {
    switch (data.action) {
      case 'schema': return out_({ ok: true, data: withLock_(function () { return schema_(data.sheets); }) });
      case 'read': return out_({ ok: true, data: read_(data.sheets) });
      case 'find': return out_({ ok: true, data: find_(data.sheet, data.column, data.values) });
      case 'insert': return out_({ ok: true, data: withLock_(function () { return insert_(data.sheet, data.row, data.key); }) });
      case 'update': return out_({ ok: true, data: withLock_(function () { return update_(data.sheet, data.row, data.key); }) });
      case 'replace': return out_({ ok: true, data: withLock_(function () { return replace_(data.sheet, data.column, data.value, data.rows); }) });
      case 'next': return out_({ ok: true, data: withLock_(function () { return next_(data.key); }) });
      case 'notify': notify_(data, props); return out_({ ok: true, data: null });
      default: return out_({ ok: false, error: 'action' });
    }
  } catch (err) {
    return out_({ ok: false, error: String(err && err.message || err) });
  }
}

/** Ejecutar una vez desde el editor: zona horaria de Ecuador y permisos. */
function instalar() {
  var ss = SpreadsheetApp.getActive();
  ss.setSpreadsheetTimeZone('America/Guayaquil');
  sheet_(CONFIG, ['Clave', 'Valor']);
}

// --- Acciones ---------------------------------------------------------------

function schema_(sheets) {
  Object.keys(sheets || {}).forEach(function (name) {
    var cols = sheets[name];
    var sh = sheet_(name, cols.map(function (c) { return c.titulo; }));
    var headers = headers_(sh);
    cols.forEach(function (c) {
      var col = headers.indexOf(c.titulo) + 1;
      var range = sh.getRange(2, col, sh.getMaxRows() - 1, 1);
      // Texto plano en todo lo que no es fecha: así un teléfono no pierde ceros ni se vuelve número.
      range.setNumberFormat(c.fecha ? 'dd/MM/yyyy HH:mm' : '@');
      if (c.lista) range.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(c.lista, true).build());
    });
  });
  sheet_(CONFIG, ['Clave', 'Valor']);
  return true;
}

function read_(names) {
  var out = {};
  (names || []).forEach(function (n) { out[n] = rows_(must_(n)); });
  return out;
}

function find_(name, column, values) {
  var wanted = {};
  (values || []).slice(0, MAX_FIND).forEach(function (v) { wanted[String(v)] = true; });
  return rows_(must_(name)).filter(function (r) { return wanted[String(r[column])]; });
}

function insert_(name, row, key) {
  var sh = must_(name);
  var headers = headers_(sh);
  if (key && rowIndex_(sh, headers, key, row[key]) > 0) throw new Error('duplicado ' + row[key]);
  sh.appendRow(toValues_(headers, row));
  return true;
}

function update_(name, row, key) {
  var sh = must_(name);
  var headers = headers_(sh);
  var i = rowIndex_(sh, headers, key, row[key]);
  if (i < 1) throw new Error('no existe ' + row[key]);
  sh.getRange(i, 1, 1, headers.length).setValues([toValues_(headers, row)]);
  return true;
}

function replace_(name, column, value, rows) {
  if (value === '' || value == null) throw new Error('valor');
  var sh = must_(name);
  var headers = headers_(sh);
  var col = headers.indexOf(column);
  if (col < 0) throw new Error('columna ' + column);
  var last = sh.getLastRow();
  if (last >= 2) {
    var values = sh.getRange(2, col + 1, last - 1, 1).getValues();
    // De abajo hacia arriba para que los índices no se corran al borrar.
    for (var i = values.length - 1; i >= 0; i--) {
      if (String(values[i][0]) === String(value)) sh.deleteRow(i + 2);
    }
  }
  var list = (rows || []).slice(0, 100).map(function (r) { return toValues_(headers, r); });
  if (list.length) sh.getRange(sh.getLastRow() + 1, 1, list.length, headers.length).setValues(list);
  return true;
}

function next_(key) {
  if (!/^[A-Z]{2,5}[0-9]{0,4}$/.test(String(key))) throw new Error('clave');
  var sh = sheet_(CONFIG, ['Clave', 'Valor']);
  var values = sh.getDataRange().getValues();
  for (var i = 1; i < values.length; i++) {
    if (values[i][0] === 'ultimo_' + key) {
      var n = Number(values[i][1]) + 1;
      sh.getRange(i + 1, 2).setValue(n);
      return n;
    }
  }
  sh.appendRow(['ultimo_' + key, 1]);
  return 1;
}

function notify_(r, props) {
  var email = props.getProperty('NOTIFY_EMAIL');
  if (!email) return;
  var panel = props.getProperty('PANEL_URL');
  var body = [
    'Nueva solicitud ' + r.code + ' (' + r.kind + ')',
    '',
    'Nombre: ' + r.name,
    'Comunidad o sector: ' + r.community,
    r.phone ? 'Teléfono: ' + r.phone : 'No dejó teléfono',
    'Origen: ' + (r.source || 'directo'),
    '',
    r.message,
    '',
    'El cliente debería escribir por WhatsApp con el código ' + r.code + '.',
    panel ? 'Abrir en el panel: ' + panel + '/solicitudes/' + r.code : 'Planilla: ' + SpreadsheetApp.getActive().getUrl(),
  ].join('\n');
  MailApp.sendEmail({ to: email, subject: 'WASI: nueva solicitud ' + r.code + ' · ' + r.kind, body: body });
}

// --- Utilidades -------------------------------------------------------------

function withLock_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

/** Devuelve la pestaña, creándola con sus encabezados si falta; agrega columnas nuevas al final. */
function sheet_(name, titles) {
  var ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, titles.length).setValues([titles]);
  } else {
    var have = headers_(sh);
    var missing = titles.filter(function (t) { return have.indexOf(t) < 0; });
    if (missing.length) sh.getRange(1, have.length + 1, 1, missing.length).setValues([missing]);
  }
  var width = sh.getLastColumn();
  sh.getRange(1, 1, 1, width).setFontWeight('bold').setBackground('#154a9a').setFontColor('#ffffff');
  sh.setFrozenRows(1);
  // Encabezados protegidos: el dueño puede editar datos, pero no renombrar columnas por error.
  var tagged = sh.getProtections(SpreadsheetApp.ProtectionType.RANGE).filter(function (x) {
    return x.getDescription() === 'Encabezados de ElectroFlow';
  });
  tagged.forEach(function (x) { x.remove(); });
  sh.getRange(1, 1, 1, width).protect().setDescription('Encabezados de ElectroFlow').setWarningOnly(true);
  return sh;
}

function must_(name) {
  var sh = SpreadsheetApp.getActive().getSheetByName(String(name));
  if (!sh) throw new Error('falta la pestaña ' + name);
  return sh;
}

function headers_(sh) {
  if (sh.getLastColumn() < 1) return [];
  return sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
}

function rows_(sh) {
  var values = sh.getDataRange().getValues();
  var headers = values.shift() || [];
  return values
    .filter(function (r) { return r.join('') !== ''; })
    .map(function (r) {
      var o = {};
      headers.forEach(function (h, i) {
        var v = r[i];
        o[h] = v instanceof Date ? v.toISOString() : v;
      });
      return o;
    });
}

function rowIndex_(sh, headers, key, value) {
  var col = headers.indexOf(key);
  if (col < 0 || value === '' || value == null) return -1;
  var last = sh.getLastRow();
  if (last < 2) return -1;
  var found = sh.getRange(2, col + 1, last - 1, 1).createTextFinder(String(value)).matchEntireCell(true).findNext();
  return found ? found.getRow() : -1;
}

/** Fila en el orden de los encabezados. Las fechas ISO se guardan como fecha real de la hoja. */
function toValues_(headers, row) {
  return headers.map(function (h) {
    var v = row[h];
    if (v == null) return '';
    if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(v)) return new Date(v);
    return v;
  });
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
