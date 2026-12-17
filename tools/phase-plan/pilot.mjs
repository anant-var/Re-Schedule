import {Workbook,SpreadsheetFile,FileBlob} from '@oai/artifact-tool';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const {pp,jobs}=JSON.parse(await fs.readFile('tools/phase-plan/phase0.json','utf8'));
const w=Workbook.create({defaultFont:'Helvetica Neue'}), overview=w.worksheets.add('Phases'),work=w.worksheets.add('Backlog');
const output='docs/trackers/Pilot-Tracker.xlsx';
const ink='#193B32',forest='#185A45',light='#E1EFE5',base='#F4F8F4',gray='#465F55',white='#FFFFFF';
const font=(bold=false,color=ink,size=10)=>({name:'Helvetica Neue',color,size,bold});
const cell=(s,a,v)=>s.getRange(a).values=[[v]];
const formula=(s,a,v)=>s.getRange(a).formulas=[[v]];
const row=(s,r,values)=>s.getRangeByIndexes(r-1,1,1,values.length).values=[values];
const columns='BCDEFGHIJK';
function setup(s,title,end,widths){
 let last=columns[widths.length-1];
 s.showGridLines=false;
 const used=s.getRange('A2:'+last+end);used.format.font=font();used.format.verticalAlignment='center';used.format.rowHeight=14;
 s.getRange('A2').format.columnWidth=2.83203125;
 widths.forEach((v,i)=>s.getRange(columns[i]+'2').format.columnWidthPx=v);
 cell(s,'B2',title);cell(s,'B3',s.name);
 const top=s.getRange('B2:'+last+'2');top.format.font=font(true,forest,14);top.format.rowHeight=23;
 top.format.borders={bottom:{style:'thin',color:'#A0BBAC'}};
 s.getRange('B3').format.font=font(false,gray);
}
function header(s,r,last,items){
 row(s,r,items);cell(s,'A'+r,'x');s.getRange('A'+r).format.font=font(false,'#B1C5B7');
 const a=s.getRange('B'+r+':'+last+r);a.format.fill=forest;a.format.font=font(true,white);a.format.horizontalAlignment='center';
 a.format.borders={insideVertical:{color:white,style:'thin'}};
}
setup(overview,'Re-Schedule development plan',23,[74,238,96,70,68,76,90,465]);
setup(work,'Re-Schedule delivery backlog',72,[64,75,80,106,120,370,530,156]);
overview.tabColor=forest;
cell(overview,'B5','Update Status on Backlog after checking each result. Progress counts work items equally. Each sprint represents two weeks.');
overview.getRange('B5').format.font.italic=true;
header(overview,7,'I',['Phase','Deliverable','Sprints','Items','Done','Blocked','Progress','Exit check']);
const st=['Planned','Active','Blocked','Done'];
cell(work,'B5','Change Status to Done after checking the result. Frame numbers match the Figma boards. The lead is a proposed role.');
work.getRange('B5').format.font.italic=true;
header(work,6,'I',['ID','Phase','Sprint','Lead','Status','Work item','Acceptance check','Frames']);
const table=work.tables.add('B6:I72',true,'Delivery');table.showFilterButton=true;table.style='TableStyleLight1';table.showBandedRows=false;
work.freezePanes.freezeRows(6);
work.freezePanes.freezeColumns(2);
for (let [i,[id,p,s,role,what,test,f]] of jobs.entries()){
 const r=i+7;
 row(work,r,[id,p,s,role,p==="P0"?"Active":st[0],what,test,f==='-'?'':f.replaceAll(' ', ', ')]);
 const a=work.getRange('B'+r+':I'+r);
 a.format.rowHeight=what.length>51||test.length>74||f.length>15?29:14;
 if((s%2)===0)a.format.fill=base;
 if(i%3===0)a.format.borders={top:{style:'thin',color:'#B6CCBE'}};
}
work.getRange('G7:I72').format.wrapText=true;
work.getRange('D7:D72').format.numberFormat='"S"0';
work.getRange('B7:B72').format.font=font(true,forest);
work.getRange('D7:D72').setNumberFormat('"S"0');
work.getRange('D7:D72').format.horizontalAlignment='right';
let status=work.getRange('F7:F72');status.format.fill='#FFF1C9';status.format.font=font(true,'#6D4D13');
status.dataValidation={rule:{type:'list',values:st}};
for(const [key,bg,fg] of [['Blocked','#FCE3D9','#913A20'],['Active','#DFEAF8','#264D7B'],['Done',light,forest]])status.conditionalFormats.addCustom('=$F7="'+key+'"',{fill:bg,font:{bold:true,color:fg}});
const ids='Backlog!$B$7:$B$72',phases='Backlog!$C$7:$C$72',states='Backlog!$F$7:$F$72';
for(let [i,[k,title,a,b,check]] of pp.entries()){
 let r=i+8; row(overview,r,[k,title,a===b?'S'+a:'S'+a+'–'+b,null,null,null,null,check]);
 if(i%2===0)overview.getRange('B'+r+':I'+r).format.fill=base;
 formula(overview,'E'+r,'=COUNTIFS('+ids+',"<>"' + ','+phases+',$B'+r+')');
 for(let col of ['F','G'])formula(overview,col+r,'=COUNTIFS('+ids+',"<>"' + ','+phases+',$B'+r+','+states+','+col+'$7)');
 formula(overview,'H'+r,'=IFERROR(F'+r+'/E'+r+',"n.a.")');
}
cell(overview,'B19','Total');for(let c of ['E','F','G'])formula(overview,c+'19','=SUM('+c+'8:'+c+'18)');
formula(overview,'H19','=IFERROR(F19/E19,"n.a.")');
overview.getRange('B19:I19').format.fill=light;overview.getRange('B19:I19').format.font=font(true);
overview.getRange('E8:G19').setNumberFormat('#,##0');overview.getRange('H8:H19').setNumberFormat('0%');overview.getRange('E8:H19').format.horizontalAlignment='right';
overview.getRange('G8:G19').conditionalFormats.add('cellIs',{operator:'greaterThan',formula:0,format:{fill:'#FCE3D9',font:{color:'#913A20',bold:true}}});
overview.getRange('B8:B18').format.font=font(true,forest);
header(overview,21,'E',st);
for(let c of 'BCDE')formula(overview,c+'22','=COUNTIFS('+ids+',"<>"' + ','+states+','+c+'21)');
overview.getRange('B22:E22').setNumberFormat('#,##0');overview.getRange('B22:E22').format.horizontalAlignment='right';
await fs.mkdir('tmp/planning',{recursive:true});
w.recalculate();
console.log((await w.inspect({kind:'table',range:'Phases!E18:H19',include:'values,formulas',maxChars:420})).ndjson);
console.log((await w.inspect({kind:'match',searchTerm:'#REF!|#DIV/0!|#VALUE!|#NAME[?]|#N/A|#NUM!|#NULL!|#SPILL!|#CALC!',options:{useRegex:true,maxResults:5},maxChars:220})).ndjson);
for(let [sheetName,range] of [['Phases','A1:I23'],['Backlog','A1:I16']]){
 let png=await w.render({sheetName,range,scale:1,format:'png'});await fs.writeFile('tmp/planning/'+sheetName+'.png',new Uint8Array(await png.arrayBuffer()));
}
await (await SpreadsheetFile.exportXlsx(w)).save(output);
const c=await SpreadsheetFile.importXlsx(await FileBlob.load(output)), b=c.worksheets.getItem('Backlog'), o=c.worksheets.getItem('Phases');
function test(expected){
 c.recalculate();let v=o.getRange('E19:G19').values[0];console.log(v);assert.deepEqual(v,expected);
}
test([66,0,0]);cell(b,'F7','Done');cell(b,'F72','Blocked');test([66,1,1]);cell(b,'B7',null);test([65,0,1]);cell(b,'B7','T01');cell(b,'F7','Active');cell(b,'F72','Planned');test([66,0,0]);

