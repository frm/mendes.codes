import json,urllib.request,secrets,re,datetime
B='http://localhost:3000';P=secrets.token_hex(12);tok=None
def call(m,p,d=None,raw=False,h={}):
    r=urllib.request.Request(B+p,method=m,data=json.dumps(d).encode() if d is not None else None,headers={'Content-Type':'application/json',**({'Authorization':'JWT '+tok} if tok else {}),**h})
    try:
        x=urllib.request.urlopen(r);t=x.read();return x.status,(t.decode() if raw else json.loads(t))
    except urllib.error.HTTPError as e: return e.code,e.read().decode()[:200]
class NoRe(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*a): return None
page=lambda p:call('GET',p,raw=True)
import os
P=open('/tmp/cred').read() if os.path.exists('/tmp/cred') else P;open('/tmp/cred','w').write(P)
s,x=call('POST','/api/users/first-register',{'email':'test@example.test','password':P,'confirm-password':P});print('first user',s);tok=x['token']
print('second first-user attempt',call('POST','/api/users/first-register',{'email':'evil@example.test','password':'x'*12})[0])
T=lambda t:{'root':{'type':'root','version':1,'direction':'ltr','format':'','indent':0,'children':[{'type':'paragraph','version':1,'direction':'ltr','format':'','indent':0,'textFormat':0,'children':[{'type':'text','version':1,'text':t,'format':0,'style':'','mode':'normal','detail':0}]}]}}
now=datetime.datetime.now(datetime.timezone.utc).isoformat()
s,x=call('POST','/api/posts?draft=true',{'title':'A brand new Draft’s test','kind':'hosted','publishedAt':now,'body':T('Secret words.'),'_status':'draft'});i=x['doc']['id'];sl=x['doc']['slug'];print('draft',s,sl)
keep=tok;tok=None;open('/tmp/x','w').write('')
print('draft hidden: page',page('/blog/'+sl)[0],'| api',call('GET','/api/posts?where[slug][equals]='+sl)[1]['totalDocs'],'| list','brand new' in page('/blog')[1],'| anonymous edit',call('PATCH',f'/api/posts/{i}',{'title':'x'})[0],'| anonymous create',call('POST','/api/posts',{'title':'x'})[0],'| versions',call('GET','/api/posts/versions')[0]);tok=keep
# preview with the signed-in cookie
o=urllib.request.build_opener(NoRe)
try: o.open(urllib.request.Request(B+'/preview?slug='+sl,headers={'Cookie':'payload-token='+tok,'Sec-Fetch-Site':'same-origin'}))
except urllib.error.HTTPError as e: ck=e.headers['set-cookie'].split(';')[0];print('preview',e.code,e.headers['location']);v=urllib.request.urlopen(urllib.request.Request(B+'/blog/'+sl,headers={'Cookie':ck})).read().decode();print('preview shows draft','Secret words.' in v,'Leave preview' in v)
print('publish',call('PATCH',f'/api/posts/{i}',{'_status':'published'})[0],'page',page('/blog/'+sl)[0],'| latest',re.search(r'Latest</span><a[^>]*>(.*?)</a>',page('/blog')[1])[1],'| feed',sl in page('/feed.xml')[1],'| sitemap',sl in page('/sitemap.xml')[1])
s,x=call('POST','/api/posts',{'title':'Written elsewhere','kind':'link','url':'https://example.com/post','publishedAt':now,'summary':'On another site.','_status':'published'});j=x['doc']['id'];w=page('/blog')[1];print('linked post',s,re.search(r'Latest</span>(<a.*?</a>)',w)[1],'| own page',page('/blog/written-elsewhere')[0],'| next skips it','example.com' not in page('/blog/a-look-into-bloom-filters-with-ruby')[1])
print('look',call('POST','/api/globals/look',{'accentMode':'daily','ink':'black'})[0],re.search(r'dataset\.ink=.*?(?=\})',page('/about')[1])[0][:200]);call('POST','/api/globals/look',{'accentMode':'fixed','accent':'oxblood','ink':'accent'})
s,x=call('PATCH',f'/api/posts/{j}',{'url':'javascript:alert(1)'});print('javascript: link',s,'rendered as link' if 'href="javascript' in page('/blog')[1] else 'not a link')
print('delete',call('DELETE',f'/api/posts/{i}')[0],call('DELETE',f'/api/posts/{j}')[0],'gone',page('/blog/'+sl)[0],'| latest',re.search(r'Latest</span><a[^>]*>(.*?)</a>',page('/blog')[1])[1])
open('/tmp/cred','w').write(P)
