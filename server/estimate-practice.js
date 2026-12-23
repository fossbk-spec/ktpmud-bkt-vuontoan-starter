'use strict';
const FIXTURES = Object.freeze([
 {id:'mul-01',operation:'multiply',a:48,b:6,estimate:300,tolerance:20,exact:288,prompt:'48 × 6'},
 {id:'mul-02',operation:'multiply',a:236,b:4,estimate:960,tolerance:40,exact:944,prompt:'236 × 4'},
 {id:'mul-03',operation:'multiply',a:73,b:5,estimate:350,tolerance:30,exact:365,prompt:'73 × 5'},
 {id:'mul-04',operation:'multiply',a:124,b:3,estimate:360,tolerance:30,exact:372,prompt:'124 × 3'},
 {id:'mul-05',operation:'multiply',a:289,b:2,estimate:580,tolerance:30,exact:578,prompt:'289 × 2'},
 {id:'mul-06',operation:'multiply',a:57,b:8,estimate:480,tolerance:40,exact:456,prompt:'57 × 8'},
 {id:'div-01',operation:'divide',a:119,b:6,estimate:20,tolerance:2,exact:'19 dư 5',prompt:'119 : 6'},
 {id:'div-02',operation:'divide',a:83,b:4,estimate:20,tolerance:2,exact:'20 dư 3',prompt:'83 : 4'},
 {id:'div-03',operation:'divide',a:242,b:8,estimate:30,tolerance:3,exact:'30 dư 2',prompt:'242 : 8'},
 {id:'div-04',operation:'divide',a:157,b:5,estimate:30,tolerance:3,exact:'31 dư 2',prompt:'157 : 5'},
 {id:'div-05',operation:'divide',a:361,b:9,estimate:40,tolerance:4,exact:'40 dư 1',prompt:'361 : 9'},
 {id:'div-06',operation:'divide',a:198,b:4,estimate:50,tolerance:4,exact:'50 dư 2',prompt:'198 : 4'}
]);
function parseEstimate(raw) {
 if (typeof raw !== 'string' && typeof raw !== 'number') return null;
 const value=String(raw).trim().replace(/\s/g,'').replace(',','.');
 if (!value || value.length>40) return null;
 const range=value.match(/^(-?\d+(?:\.\d+)?)[-–](-?\d+(?:\.\d+)?)$/);
 if (range) { const min=Number(range[1]),max=Number(range[2]); return Number.isFinite(min)&&Number.isFinite(max)&&min<=max?{min,max}:null; }
 if (!/^-?\d+(?:\.\d+)?$/.test(value)) return null;
 const n=Number(value); return Number.isFinite(n)?{min:n,max:n}:null;
}
function gradeEstimate(f, raw) {
 const p=parseEstimate(raw);
 if(!p) return {valid:false,accepted:false,feedback:'Vui lòng nhập một số hoặc khoảng dạng 280-320.'};
 const accepted=p.min<=f.estimate+f.tolerance && p.max>=f.estimate-f.tolerance;
 return {valid:true,accepted,feedback:accepted?'Ước lượng hợp lý! Em đã có thể chuyển sang bước tính chính xác.':'Ước lượng chưa nằm trong khoảng hợp lý. Em hãy thử lại trước khi tính chính xác.'};
}
function gradeExact(f, raw) {
 const value=String(raw??'').trim().toLowerCase().replace(/\s+/g,' ');
 if(f.operation==='multiply') {
  const n=value.replace(/[.,\s]/g,'');
  if(!/^\d+$/.test(n)) return {valid:false,correct:false,feedback:'Hãy nhập kết quả là một số tự nhiên.'};
  const correct=Number(n)===f.exact;
  return {valid:true,correct,feedback:correct?'Kết quả chính xác! ✓':'Kết quả chính xác chưa đúng. Em thử lại nhé.'};
 }
 const normalized=value.replace(/(\d+)\s*du\s*(\d+)/,'$1 dư $2');
 if(!/^\d+(?:\s+dư\s+\d+)?$/.test(normalized)) return {valid:false,correct:false,feedback:'Nhập thương, hoặc theo dạng “19 dư 5”.'};
 const correct=normalized===String(f.exact).toLowerCase();
 return {valid:true,correct,feedback:correct?'Kết quả chính xác! ✓':'Kết quả chính xác chưa đúng. Em thử lại nhé.'};
}
module.exports={FIXTURES,parseEstimate,gradeEstimate,gradeExact};
