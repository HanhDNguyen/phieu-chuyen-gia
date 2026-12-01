import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { recordFixture } from './fixtures.js';

function receiver() {
  const rows=[[]];let locked=false;
  const sheet={getLastRow:()=>rows.length,getRange:(row,col,height=1,width=1)=>({
    setValues:values=>{for(let i=0;i<values.length;i++)rows[row-1+i]=values[i];},
    getValue:()=>rows[row-1]?.[col-1],
    getValues:()=>rows.slice(row-1,row-1+height).map(r=>r.slice(col-1,col-1+width)),
    createTextFinder:id=>({matchEntireCell(){return this;},useRegularExpression(){return this;},findNext(){const index=rows.findIndex(r=>r[0]===id);return index>=1?{getRow:()=>index+1}:null;}}),
  })};
  const context=vm.createContext({console:{error(){}},PropertiesService:{getScriptProperties:()=>({getProperty:()=> 'test-sheet'})},
    LockService:{getScriptLock:()=>({waitLock(){locked=true;},hasLock:()=>locked,releaseLock(){locked=false;}})},
    ContentService:{MimeType:{JSON:'json'},createTextOutput:text=>({text,setMimeType(){return this;}})},
    SpreadsheetApp:{openById:()=>({getSheetByName:()=>sheet}),flush(){}},
    Utilities:{DigestAlgorithm:{SHA_256:'sha256'},Charset:{UTF_8:'utf8'},computeDigest:(_,text)=>Array.from(createHash('sha256').update(text).digest())},
  });
  vm.runInContext(fs.readFileSync(new URL('../google-apps-script/Code.gs',import.meta.url),'utf8'),context);
  rows[0]=context.responseHeaders_();
  return{context,rows,send:r=>JSON.parse(context.doPost({postData:{contents:JSON.stringify(r)}}).text)};
}
test('receiver saves all fields once and acknowledges an identical retry',()=>{
  const {send,rows,context}=receiver(),record=recordFixture();record.sectionComments.GQ='Góp ý nhóm 8';
  assert.equal(send(record).ok,true);assert.equal(rows.length,2);assert.equal(rows[1].length,121);assert.equal(rows[1][119],'Góp ý nhóm 8');
  assert.equal(send(record).duplicate,true);assert.equal(rows.length,2);
  const restored=JSON.parse(JSON.stringify(context.rowRecord_(rows[1])));assert.deepEqual(restored,record);
});
test('receiver rejects conflicting IDs and invalid scores without changing saved data',()=>{
  const {send,rows}=receiver(),record=recordFixture();send(record);const modified=structuredClone(record);modified.answers.TT1.content=1;assert.equal(send(modified).ok,false);assert.equal(rows.length,2);assert.equal(rows[1][7],5);
  const invalid=recordFixture('invalid-record-0001');invalid.answers.GQ4.wording=6;assert.equal(send(invalid).ok,false);assert.equal(rows.length,2);
});
test('public health response does not expose expert records and cell text is escaped',()=>{
  const {send,context}=receiver();send(recordFixture());const health=JSON.parse(context.doGet().text);assert.deepEqual(Object.keys(health).sort(),['configured','ok','service']);assert.equal(context.safeCell_('=SUM(1,2)'),"'=SUM(1,2)");assert.equal(context.safeCell_(5),5);
});
