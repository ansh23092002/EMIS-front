import { escapeHtml } from 'src/app/helper/print-window';

/**
 * HTML copy of legacy Indent/DmeEQIndentGenSummary.rdlc (rdlDMEAIReport.aspx):
 * A4 landscape, 0.25in margins, same header lines, 9 columns with the RDLC widths, signature block.
 * Input is the `GET DMEOrder/facility-indents/{id}/report` response.
 */
export function buildDmeIndentPrintHtml(res: Record<string, unknown>): string {
  const pick = (r: Record<string, unknown> | undefined, k: string): unknown =>
    r?.[k] ?? r?.[k[0].toUpperCase() + k.slice(1)] ?? '';
  const e = (v: unknown) => escapeHtml(v);

  const h = (pick(res, 'header') || {}) as Record<string, unknown>;
  const raw = pick(res, 'lines');
  const lines = (Array.isArray(raw) ? raw : []) as Record<string, unknown>[];
  const budget = String(pick(h, 'budgetName') || '');
  const itemCount = new Set(lines.map((r) => String(pick(r, 'itemCode') || pick(r, 'itemName')))).size;

  const num = (v: unknown) => (Number(v) || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });

  const rows = lines
    .map((r, i) => {
      const rc = String(pick(r, 'rcStatus') || '');
      // Legacy text; the API shortens it to "RC not Valid".
      const rcText = /^rc not valid$/i.test(rc) ? 'RC Not Valid & Specification is uploaded' : rc;
      return `<tr>
<td class="c">${i + 1}</td>
<td>${e(pick(r, 'locationName'))}</td>
<td class="c">${e(pick(r, 'itemCode'))}</td>
<td>${e(pick(r, 'itemName'))}</td>
<td class="c">${e(pick(r, 'indentQuantity'))}</td>
<td class="r">${num(pick(r, 'estimatedCost'))}</td>
<td class="r">${num(pick(r, 'value'))}</td>
<td>${e(rcText)}</td>
<td>${e(pick(r, 'remarks'))}</td>
</tr>`;
    })
    .join('');

  return `<!doctype html><html><head><meta charset="utf-8">
<title>Eq_Indent_${e(pick(h, 'indentId'))}</title>
<style>
@page { size: A4 landscape; margin: 0.3in; }
* { box-sizing: border-box; }
body { font-family: Arial, sans-serif; font-size: 9pt; color: #000; margin: 0; }
.title { font-size: 14pt; font-weight: bold; text-align: center; padding-bottom: 6px; border-bottom: 1.5px solid #000; margin-bottom: 8px; }
.info { width: 100%; border-collapse: collapse; margin-bottom: 8px; }
.info td { border: none; padding: 2px 0; width: 25%; }
.info .lbl { font-weight: bold; }
.grid { width: 100%; border-collapse: collapse; table-layout: fixed; }
.grid th, .grid td { border: 1px solid #000; padding: 4px 5px; vertical-align: middle; word-wrap: break-word; }
.grid th { font-weight: bold; text-align: center; background: #e5e7eb; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.grid thead { display: table-header-group; }
.grid tr { page-break-inside: avoid; break-inside: avoid; }
.c { text-align: center; } .r { text-align: right; white-space: nowrap; }
.sign { display: flex; justify-content: space-between; align-items: flex-start; margin-top: 36px; font-weight: bold; page-break-inside: avoid; }
.sign > div { width: 3in; }
.sign .head { font-size: 10pt; margin-bottom: 8px; text-decoration: underline; }
.sign .line { margin: 6px 0; }
.sign .right { text-align: center; }
</style></head><body>
<div class="title">Equipment Indent for Year : ${e(pick(h, 'year'))}</div>
<table class="info">
  <tr><td colspan="4"><span class="lbl">Hospital/Health Facility :-</span> ${e(pick(h, 'mcName'))}</td></tr>
  <tr>
    <td><span class="lbl">Dispatch No :-</span> ${e(pick(h, 'dispatchNo'))}</td>
    <td><span class="lbl">Dispatch Date :-</span> ${e(pick(res, 'dispatchDate'))}</td>
    <td><span class="lbl">AS Letter No :-</span> ${e(pick(h, 'asLetterNo'))}</td>
    <td><span class="lbl">AS Letter Date :-</span> ${e(pick(h, 'asDate'))}</td>
  </tr>
  <tr>
    <td><span class="lbl">No of Indented Items :-</span> ${itemCount}</td>
    <td colspan="3">${budget ? `<span class="lbl">Budget Head :-</span> ${e(budget)}` : ''}</td>
  </tr>
</table>
<table class="grid">
<colgroup>
<col style="width:4%"><col style="width:13%"><col style="width:8%"><col style="width:20%"><col style="width:7%">
<col style="width:9%"><col style="width:10%"><col style="width:13%"><col style="width:16%">
</colgroup>
<thead><tr>
<th>Sr.</th><th>Dept./Location</th><th>Code</th><th>Equipment</th><th>Indent QTY</th>
<th>RC/Approx Rate</th><th>Indent Value (Approx)</th><th>RC End DT/Specification</th><th>Remarks (if Any)</th>
</tr></thead>
<tbody>${rows || '<tr><td colspan="9" class="c">No items in this indent.</td></tr>'}</tbody>
</table>
<div class="sign">
  <div class="left">
    <div class="head">Annual Indent Prepared By</div>
    <div class="line">Name :</div>
    <div class="line">Designation :</div>
    <div class="line">Mobile No :</div>
  </div>
  <div class="right">
    <div class="line">Signature</div>
    <div class="line">${e(pick(res, 'sealDesignation'))}</div>
    <div class="line">Name</div>
    <div class="line">Seal</div>
  </div>
</div>
</body></html>`;
}
