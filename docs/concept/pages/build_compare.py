import re,glob,os
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/site')
PAIRS={"2":("02-candidate-ai-fluency-in-house.html","02-candidate-ai-fluency-assessment.html","AI skills of candidates"),
"3":("03-ats-and-ai-in-house.html","03-ats-and-ai.html","ATS and AI"),
"5":("05-candidate-sourcing-in-house.html","05-candidate-sourcing.html","Candidate sourcing")}
def parts(f):
    s=open(f).read()
    styles=re.findall(r'<style>(.*?)</style>',s,re.S)
    body=s[s.find('<body>')+6:s.rfind('</body>')]
    body=re.sub(r'<nav class="pagenav".*?</nav>\n?','',body,flags=re.S)
    body=re.sub(r'<style>.*?</style>\n?','',body,flags=re.S)
    body=re.sub(r'<script>.*?</script>\n?','',body,flags=re.S)
    body=re.sub(r'<div class="top">.*?(?=<div class="frame")','',body,count=1,flags=re.S)
    body=re.sub(r'\sid="[^"]*"','',body)
    return styles,body
for k,(a,b,title) in PAIRS.items():
    sa,ba=parts(a); sb,bb=parts(b)
    css=sa[0]  # page template style (same on both)
    css=css.replace('body{','.pane{')
    bar=''.join('<a href="compare-%s.html"%s>%s · %s</a>'%(kk,' aria-current="page"' if kk==k else '',kk,t) for kk,(_,_,t) in PAIRS.items())
    html='''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Compare: %s</title>
<style>%s
html,body{margin:0;height:100%%}
body{display:flex;flex-direction:column;font:13px/1.3 system-ui,sans-serif;background:var(--bg);color:var(--ink)}
.bar{flex:none;display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:8px 12px;background:light-dark(#111,#eee);color:light-dark(#eee,#111)}
.bar a{color:inherit;text-decoration:none;padding:6px 10px;border:1px solid transparent;min-height:32px;display:inline-flex;align-items:center}
.bar a[aria-current=page]{border-color:currentColor;font-weight:700}
.bar .sp{flex:1}.bar label{display:inline-flex;gap:6px;align-items:center;cursor:pointer}
.cols{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;gap:2px;background:var(--line)}
.pane{overflow:auto;height:100%%;background:var(--bg)}
.ph2{position:sticky;top:0;z-index:4;padding:6px 12px;font-weight:700;background:var(--page);border-bottom:1px solid var(--line)}
.ph2 a{font-weight:400;margin-left:8px;color:inherit}
.pane .frame{margin:8px}
</style></head><body>
<div class="bar"><a href="index.html">All pages</a><span style="opacity:.6;font-weight:700;padding:0 4px 0 12px">Compare:</span>%s<span class="sp"></span><label><input type="checkbox" id="sync" checked> Scroll together</label></div>
<div class="cols">
<div class="pane" id="pa"><div class="ph2">In-house TA teams<a href="%s">open page</a></div>
%s</div>
<div class="pane" id="pb"><div class="ph2">Recruitment agencies<a href="%s">open page</a></div>
%s</div>
</div>
<script>
const A=document.getElementById('pa'),B=document.getElementById('pb'),S=document.getElementById('sync');let lock=null;
function link(x,y){x.addEventListener('scroll',()=>{if(!S.checked||lock===y)return;lock=x;
y.scrollTop=x.scrollTop/Math.max(1,x.scrollHeight-x.clientHeight)*Math.max(1,y.scrollHeight-y.clientHeight);
requestAnimationFrame(()=>requestAnimationFrame(()=>{if(lock===x)lock=null}))},{passive:true})}
link(A,B);link(B,A);
</script></body></html>'''%(title,css,bar,a,ba,b,bb)
    keep=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'keep.js')).read() if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)),'keep.js')) else ''
    html=html.replace('</head>',keep+'</head>',1)
    open('compare-%s.html'%k,'w').write(html)
# nav links
for f in glob.glob('*.html'):
    if f.startswith('compare'): continue
    s=open(f).read(); s2=re.sub(r'compare\.html#(\d)',r'compare-\1.html',s)
    if s2!=s: open(f,'w').write(s2)
open('compare.html','w').write('<!DOCTYPE html><html><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=compare-2.html"><title>Compare</title></head><body><a href="compare-2.html">Compare pages</a></body></html>')
print('ok')
