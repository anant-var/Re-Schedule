import { SceneGraph } from '@open-pencil/scene-graph'
import { computeImageHash } from '@open-pencil/scene-graph/images'
import { createSVGNodes } from '@open-pencil/core/io/formats/svg'
import { exportFigFile, parseFigFile } from '@open-pencil/core/io/formats/fig'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const source = JSON.parse(readFileSync(new URL('../design/boards.json', import.meta.url)))
const target = new URL('../../design/exports/Re-Schedule.fig', import.meta.url)
const graph = new SceneGraph()
const page = graph.getPages()[0]
graph.updateNode(page.id,{name:'Re-Schedule · App screens'})
const paint=hex=>{
  if(!hex)return []
  assert.match(hex,/^#[0-9a-f]{6}$/i)
  const [r,g,b]=hex.slice(1).match(/../g).map(i=>parseInt(i,16)/255)
  return [{type:'SOLID',color:{r,g,b,a:1},opacity:1,visible:true}]
}
const insert=(n,parent)=>{
  const {name,x,y,width,height,type}=n
  if(type==='IMAGE'){
    const bytes=new Uint8Array(readFileSync(new URL('../../assets/garden/'+n.image+'.png',import.meta.url)))
    const hash=computeImageHash(bytes)
    graph.images.set(hash,bytes)
    graph.createNode('RECTANGLE',parent,{name,x,y,width,height,cornerRadius:n.radius||0,fills:[{type:'IMAGE',color:{r:1,g:1,b:1,a:1},visible:true,opacity:1,imageHash:hash,imageScaleMode:'FILL'}]})
    return
  }
  if(type==='SVG'){
    const result=createSVGNodes(graph,parent,n.svg,{name,x,y,fit:{width,height},transparentFrame:true})
    assert.ok(result, 'unparsed SVG '+name)
    return
  }
  const props={name,x,y,width,height,cornerRadius:n.radius||0,fills:paint(n.fill),
    strokes:paint(n.stroke),strokeWeight:1,strokeAlign:'INSIDE',clipsContent:type==='FRAME'}
  if(type==='TEXT')Object.assign(props,{text:n.text,fontFamily:n.font,fontWeight:n.weight,fontSize:n.size,
    textAlignHorizontal:n.align,lineHeight:{unit:'PIXELS',value:n.lineHeight},textAutoResize:'NONE'})
  const result=graph.createNode(type,parent,props)
  for(const child of n.children||[]) insert(child,result.id)
}
for(const n of source)insert(n,page.id)
const counts=g=>{
  const summary={}
  for(const node of g.nodes.values())summary[node.type]=(summary[node.type]||0)+1
  return summary
}
console.log('Input',counts(graph))
const bytes=await exportFigFile(graph,{documentName:'Re-Schedule'})
writeFileSync(target,bytes)
console.log('Wrote',bytes.length,'bytes')
const replay=await parseFigFile(bytes.slice().buffer)
const nodes=replay.getPages()[0].childIds.map(id=>replay.getNode(id))
console.log('Read',counts(replay),nodes.length,'top-level layers')
console.log('Embedded images',replay.images.size)
assert.ok(replay.images.size>=6)
assert.deepEqual(nodes.map(n=>[n.type,n.name,n.width,n.height]),source.map(n=>[n.type,n.name,n.width,n.height]))
for(const type of ['TEXT','VECTOR','RECTANGLE'])assert.equal(counts(replay)[type],counts(graph)[type])
console.log('Round trip passed')
