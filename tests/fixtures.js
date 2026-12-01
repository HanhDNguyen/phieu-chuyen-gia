import { INSTRUMENT_ID, ITEMS, SECTIONS } from '../src/data/survey.js';
export function recordFixture(id='fixture-record-0001',content=5,wording=3,isDemo=false) {
  return {schemaVersion:1,instrumentId:INSTRUMENT_ID,id,submittedAt:'2026-12-01T10:00:00.000Z',expert:{name:`Chuyên gia ${id}`,qualification:'TS.',organization:'Đơn vị kiểm thử',contact:''},isDemo,
    answers:Object.fromEntries(ITEMS.map(item=>[item.code,{content,wording,comment:''}])),sectionComments:Object.fromEntries(SECTIONS.map(s=>[s.id,'']))};
}
