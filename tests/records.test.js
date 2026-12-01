import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS,SECTIONS,countCompleted } from '../src/data/survey.js';
import { normalizeRecord,mergeRecords,parseImport } from '../src/lib/records.js';
import { calculateStatistics } from '../src/lib/statistics.js';
import { csvCell,recordsCsv,reportCsv } from '../src/lib/exports.js';
import { recordFixture } from './fixtures.js';
test('35 unique items and correct section sizes',()=>{
  assert.deepEqual(SECTIONS.map(s=>s.items.length),[4,4,5,4,5,5,4,4]);assert.equal(new Set(ITEMS.map(i=>i.code)).size,35);assert.deepEqual(ITEMS.map(i=>i.number),Array.from({length:35},(_,i)=>i+1));
  assert.match(ITEMS.find(i=>i.code==='QT5').text,/gặp khó khăn/);assert.match(ITEMS.find(i=>i.code==='HD5').text,/không quan tâm/);assert.match(ITEMS.find(i=>i.code==='ND5').text,/chưa nắm rõ/);
});
test('completion requires two valid scores',()=>{assert.equal(countCompleted({TT1:{content:5}}),0);assert.equal(countCompleted({TT1:{content:5,wording:4},TT2:{content:6,wording:4}}),1);assert.equal(countCompleted({TT1:{content:'5',wording:4}}),0);});
test('reject malformed and foreign imports',()=>{
  for(const value of [0,6,2.5,'4',null]){const record=recordFixture();record.answers.TT1.wording=value;assert.throws(()=>normalizeRecord(record));}
  const foreign=recordFixture();foreign.instrumentId='another-survey';assert.throws(()=>parseImport([foreign]));const incomplete=recordFixture();delete incomplete.answers.GQ4;assert.throws(()=>parseImport({submissions:[recordFixture(),incomplete]}));
});
test('merge deduplicates and never overwrites conflicts',()=>{
  const a=recordFixture(),b=recordFixture('fixture-record-0002');const result=mergeRecords([a],[a,b]);assert.equal(result.records.length,2);assert.equal(result.added,1);assert.equal(result.duplicates,1);
  const changed=structuredClone(a);changed.answers.TT1.content=1;assert.throws(()=>mergeRecords([a],[changed]));assert.equal(a.answers.TT1.content,5);
});
test('means and I-CVI exclude demo records',()=>{
  const a=recordFixture('fixture-record-0001',5,2),b=recordFixture('fixture-record-0002',3,4),demo=recordFixture('fixture-record-0003',5,5,true);a.answers.TT1.comment='Làm rõ điều kiện';
  const [s]=calculateStatistics([a,b,demo]);assert.equal(s.n,2);assert.equal(s.contentMean,4);assert.equal(s.wordingMean,3);assert.equal(s.contentCvi,50);assert.equal(s.wordingCvi,50);assert.equal(s.suggestions[0].text,'Làm rõ điều kiện');assert.equal(calculateStatistics([a,b,demo],true)[0].n,3);assert.equal(calculateStatistics([])[0].contentMean,null);
});
test('CSV has BOM and protects formulas',()=>{
  const r=recordFixture();r.answers.TT1.comment='=HYPERLINK("https://example.com")';r.sectionComments.TT='Dòng 1\nDòng 2';assert.equal(recordsCsv([r]).charCodeAt(0),0xFEFF);assert.match(recordsCsv([r]),/GQ4 - Diễn đạt/);assert.match(recordsCsv([r]),/'=HYPERLINK/);assert.equal(csvCell('a,"b"\nc'),'"a,""b""\nc"');assert.match(csvCell('\t+1'),/^"'/);assert.match(reportCsv([r]),/Ý KIẾN CHUNG/);
});
