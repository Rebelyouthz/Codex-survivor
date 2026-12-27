"""Isolated browser regression suite. Requires Chromium, Python Playwright, and installed npm dependencies."""
from playwright.sync_api import sync_playwright
import subprocess
js=subprocess.check_output(['node_modules/.bin/esbuild','src/session.ts','--bundle','--global-name=GameSave']).decode()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for mode in ('both','local','db','nolocks','abort'):
  ctx=b.new_context()
  ctx.route('**/*',lambda r:r.fulfill(body='<body>Test</body>',content_type='text/html'))
  def page():
   a=ctx.new_page()
   a.goto('http://localhost:5003/')
   a.evaluate("""mode=>{
    if(mode==='local')Object.defineProperty(window,'indexedDB',{value:undefined})
    if(mode==='db')Object.defineProperty(window,'localStorage',{get:()=>{throw Error('disabled')}})
    if(mode==='nolocks')Object.defineProperty(navigator,'locks',{value:undefined})
   }""",mode)
   a.add_script_tag(content=js)
   a.evaluate('async()=>{window.issues=[];window.s=await GameSave.connectProfile(k=>issues.push(k))}')
   return a
  a=page();z=page()
  a.evaluate("()=>{s.save({mark:1});s.save({mark:2});s.save({mark:3})}")
  assert a.evaluate("s.flush()")
  assert z.evaluate("s.writeReset().then(()=>false,()=>true)")
  assert z.evaluate("s.behind()")
  assert page().evaluate("s.snapshot.mark") == 3
  if mode=='abort':
   # A synchronous put exception must settle flush, leave the last revision
   # intact and let the next retry through without a page-level exception.
   errors=[]
   a.on('pageerror',lambda e: errors.append(str(e)))
   assert a.evaluate('''async()=>{
    const orig=IDBObjectStore.prototype.put
    IDBObjectStore.prototype.put=()=>{throw new DOMException('Write denied','QuotaExceededError')}
    try {
     s.save({mark:4})
     const ok=await Promise.race([s.flush(),new Promise((_,reject)=>setTimeout(()=>reject(Error('hung save')),5000))])
     return !ok && s.status==='unsaved' && issues.includes('unsaved')
    } finally {IDBObjectStore.prototype.put=orig}
   }''')
   assert page().evaluate('s.snapshot.mark')==3
   assert a.evaluate('s.retry()')
   assert page().evaluate('s.snapshot.mark')==4
   assert not errors,errors
   a.evaluate("""()=>{let orig=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(...v){let r=orig.apply(this,v);r.onsuccess=()=>this.transaction.abort();return r}}""")
   assert a.evaluate("s.writeReset().then(()=>false,()=>true)")
   assert page().evaluate("s.snapshot.mark")==4
  else:
   # Unlike z, this tab loaded the very profile about to be reset.
   old=page()
   assert old.evaluate('s.snapshot.mark')==3
   if mode=='both':
    # Hold a reset in flight until an old tab has queued its save behind it.
    assert a.evaluate("()=>{s.save({mark:4});return s.flush()}")
    old=page()
    assert old.evaluate('s.snapshot.mark')==4
    a.evaluate("""()=>new Promise(ready=>{
      navigator.locks.request('noll.profile',()=>new Promise(resolve=>{
        window.release=resolve; ready()
      }))
    })""")
    a.evaluate("""()=>{window.reset=s.writeReset()}""")
    a.wait_for_function("""async()=> (await navigator.locks.query()).pending.filter(l=>l.name==='noll.profile').length===1""",timeout=5000)
    old.evaluate("()=>{s.save({mark:56})}")
    a.wait_for_function("""async()=> (await navigator.locks.query()).pending.filter(l=>l.name==='noll.profile').length===2""",timeout=5000)
    a.evaluate("()=>{s.save({mark:55});release()}")
    a.evaluate("reset")
    assert not a.evaluate("s.flush()")
    assert not old.evaluate("s.flush()")
   else:
    assert a.evaluate("async()=>{s.save({mark:4});await s.writeReset();return s.retry()}")
   for late in (old,a):
    assert late.evaluate('''async()=>{
     s.save({mark:55})
     return !(await s.flush()) && !(await s.retry()) && s.status==='stale'
    }''')
   for _ in range(2):
    k=page().evaluate("s.snapshot")
    assert k['revision']==5 and 'mark' not in k,k
  x,y=page(),page()
  x.evaluate("()=>{s.save({mark:'x'})}")
  y.evaluate("()=>{s.save({mark:'y'})}")
  assert sum([x.evaluate('s.flush()'), y.evaluate('s.flush()')])==1
  assert page().evaluate('s.snapshot.mark') in ('x','y')
  print(mode,'OK',flush=True)
  ctx.close()
 b.close()
