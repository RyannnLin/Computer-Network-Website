// Validate the course data without a browser or third-party packages.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const src=['course.js','exercises.js'].map(path=>readFileSync(new URL(path,import.meta.url),'utf8')).join('\n')
const {topics,lectures,exercises,connections,comparisons,order}=runInNewContext(
  src+'\n;({topics,lectures,exercises,connections,comparisons,order})'
)
const ids=new Set(topics.map(a=>a.id))
assert.equal(ids.size,topics.length)
function pair(value) {
  assert.equal(value.length,2)
  for (const item of value) assert.ok(typeof item==='string'&&item.trim())
}
function pages(range,n) {
  const [from,to=from]=range.split('-').map(Number)
  assert.ok(from>0&&from<=to&&to<=lectures[n][2],range)
}
for (const a of topics) {
  assert.ok(order.includes(a.layer))
  for (const field of ['name','goal','method','example']) pair(a[field])
  for (const related of a.related) assert.ok(ids.has(related),related)
  pages(a.pages,a.lecture)
  if(a.review)pages(a.review,10)
}
for(const [id,value] of Object.entries(connections)){
  assert.ok(ids.has(id),id)
  pair(value)
}
for(const n of order){
  const [head,...rows]=comparisons[n]
  head.forEach(pair)
  for(const [id,...cols] of rows){
    assert.ok(ids.has(id),id)
    assert.equal(cols.length,head.length)
    cols.filter(Array.isArray).forEach(pair)
  }
}
for(const q of exercises){
  assert.ok(ids.has(q.id))
  pair(q.prompt)
  pair(q.why)
  for(const choices of q.choices){
    assert.equal(choices.length,3)
    assert.ok(choices[q.answer])
  }
}
console.log('OK:',topics.length,'topics,',topics.filter(a=>a.review).length,'review references,',exercises.length,'questions,',order.length,'comparisons')
