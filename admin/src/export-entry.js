// Minimal .xlsx writer for the admin panel's published-inventory export.
// It uses the same public field names the importer accepts, so the file can
// also be re-uploaded. No external spreadsheet library: the ZIP container is
// built with fflate and the worksheet is plain SpreadsheetML.

import { zipSync, strToU8 } from "fflate";

const COLUMNS = [
  { header: "id", key: "id", width: 12 },
  { header: "nombre_es", key: "name_es", width: 48 },
  { header: "nombre_en", key: "name_en", width: 36 },
  { header: "categoria", key: "category", width: 18 },
  { header: "condicion", key: "condition", width: 14 },
  { header: "precio_crc", key: "price_crc", width: 14, numeric: true, style: 2 },
  { header: "cantidad", key: "qty", width: 10, numeric: true },
  { header: "detalle_es", key: "detail_es", width: 40 },
  { header: "detalle_en", key: "detail_en", width: 36 },
  { header: "buscar_es", key: "search_es", width: 60 },
  { header: "foto", key: "foto", width: 40 },
  { header: "flyer_es", key: "flyer_es", width: 40 },
  { header: "flyer_en", key: "flyer_en", width: 40 },
  { header: "estado", key: null, constant: "disponible", width: 14 },
];

function colName(n) {
  let s = "";
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

function clean(value) {
  return String(value ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
}

function xmlEscape(value) {
  return clean(value).replace(/[&<>"']/g, (c) => {
    switch (c) {
      case "&": return "&amp;";
      case "<": return "&lt;";
      case ">": return "&gt;";
      case '"': return "&quot;";
      default: return "&apos;";
    }
  });
}

function cellXml(ref, value, style, numeric) {
  if (value === null || value === undefined || value === "") return "";
  if (numeric) {
    const num = Number(value);
    if (Number.isFinite(num)) {
      return `<c r="${ref}"${style ? ` s="${style}"` : ""}><v>${num}</v></c>`;
    }
  }
  const text = xmlEscape(value);
  return `<c r="${ref}" t="inlineStr"${style ? ` s="${style}"` : ""}><is><t xml:space="preserve">${text}</t></is></c>`;
}

function sheetXml(items) {
  const rows = [COLUMNS.map((c) => c.header)].concat(
    items.map((it) => COLUMNS.map((c) => (c.constant !== undefined ? c.constant : it[c.key]))),
  );
  const lastCol = colName(COLUMNS.length);
  const lastRow = rows.length;
  const cols = COLUMNS.map((c, i) => `<col min="${i + 1}" max="${i + 1}" width="${c.width}" customWidth="1"/>`).join("");
  const body = rows.map((values, r) => {
    const rowNum = r + 1;
    const cells = values.map((value, c) => {
      const col = COLUMNS[c];
      return cellXml(colName(c + 1) + rowNum, value, r === 0 ? 1 : col.style || 0, r !== 0 && col.numeric);
    }).join("");
    return `<row r="${rowNum}">${cells}</row>`;
  }).join("");

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <dimension ref="A1:${lastCol}${lastRow}"/>
  <sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
  <sheetFormatPr defaultRowHeight="15"/>
  <cols>${cols}</cols>
  <sheetData>${body}</sheetData>
  <autoFilter ref="A1:${lastCol}${lastRow}"/>
</worksheet>`;
}

const CONTENT_TYPES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;

const ROOT_RELS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

const WORKBOOK = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="Inventario publicado" sheetId="1" r:id="rId1"/></sheets>
</workbook>`;

const WORKBOOK_RELS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="11"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><name val="Calibri"/></font>
  </fonts>
  <fills count="2">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
  </fills>
  <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="3">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>
    <xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
  </cellXfs>
  <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

/** Build a valid .xlsx workbook (Uint8Array) from published inventory items. */
export function buildInventoryXlsx(items) {
  const files = {
    "[Content_Types].xml": strToU8(CONTENT_TYPES),
    "_rels/.rels": strToU8(ROOT_RELS),
    "xl/workbook.xml": strToU8(WORKBOOK),
    "xl/_rels/workbook.xml.rels": strToU8(WORKBOOK_RELS),
    "xl/styles.xml": strToU8(STYLES),
    "xl/worksheets/sheet1.xml": strToU8(sheetXml(items)),
  };
  return zipSync(files, { level: 6 });
}
