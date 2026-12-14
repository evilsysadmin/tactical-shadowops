import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
test('debrief retains all diagnostic IDs but starts with collapsed diagnostics and visible payout/actions',()=>{
 const report=html.slice(html.indexOf('<section id="report"'),html.indexOf('<details id="controls-help"'));
 const start=report.indexOf('<details id="report-full-details"'),end=report.indexOf('<footer class="report-actions"');
 assert.ok(start>0&&end>start);
 for(const id of ['report-time-metric','report-health-metric','report-alert-metric']){assert.ok(report.indexOf('id="'+id+'"')>start&&report.indexOf('id="'+id+'"')<end);assert.ok(main.includes("el('"+id+"').textContent"));}
 assert.ok(report.indexOf('id="report-payment-metric"')>0&&report.indexOf('id="report-payment-metric"')<start);
 assert.ok(main.includes("el('report-payment-metric').textContent"));
 const medals=report.indexOf('<ul id="report-medals" aria-label="Distinciones obtenidas" hidden>');
 assert.ok(medals>report.indexOf('id="report-payment-metric"')&&medals<start,'earned distinctions belong in the summary, hidden until populated');
 for(const id of ['report-stats','report-best','report-intel','report-contract','report-contributions','report-career'])assert.ok(report.indexOf('id="'+id+'"')>start&&report.indexOf('id="'+id+'"')<end);
 for(const id of ['retry','retry-new','report-missions'])assert.ok(report.indexOf('id="'+id+'"')>end);
 assert.ok(main.includes("el('report-full-details').open=false"));
 assert.ok(main.includes("const anchor=el('report-stats');let panel=el('report-score-breakdown')"));
});

test('field dossier exposes live squad and objectives before the detailed report',()=>{
 const report=html.slice(html.indexOf('<section id="report"'),html.indexOf('<details id="controls-help"'));
 const details=report.indexOf('<details id="report-full-details"');
 for(const id of ['report-summary','report-squad','report-objectives','report-salvage']){
  const index=report.indexOf('id="'+id+'"');assert.ok(index>=0&&index<details,id);
 }
 assert.ok(main.includes('renderFieldOverview(report);'));
 assert.ok(main.includes("debrief.dataset.tone="));
 assert.ok(main.includes("report.intelSecured?'Obtenida'"));
});
