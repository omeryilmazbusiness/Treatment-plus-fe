import asyncio, pathlib, sys
from playwright.async_api import async_playwright
FONTS='<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">'
BASE='''<style>*{box-sizing:border-box;margin:0;padding:0}html,body{width:1080px;height:1350px}
body{font-family:Inter,sans-serif;position:relative;overflow:hidden}
.h{font-family:Fraunces,serif;font-weight:800;letter-spacing:-0.02em}
.foot{position:absolute;left:84px;right:84px;bottom:64px;display:flex;align-items:center;justify-content:space-between;font-size:28px;font-weight:600}
.foot .l{display:flex;align-items:center;gap:18px}.foot img{width:52px;height:52px}
.kick{position:absolute;left:84px;top:84px;font-size:26px;letter-spacing:.2em;font-weight:600}
</style>'''
def foot(c1,c2): return f'<div class="foot"><div class="l"><img src="logo.svg"><span style="color:{c1}">Treatment Plus</span></div><span style="color:{c2}">@treatmentpluscom</span></div>'

# Post1 TR: WhatsApp quote trap. Navy + ice, accent blue (Palette A)
P1=f'''<html><head><meta charset="utf-8">{FONTS}{BASE}</head><body style="background:#0B1D3A;color:#F7FAFC">
<div style="position:absolute;left:-200px;bottom:-260px;width:700px;height:700px;border-radius:50%;background:radial-gradient(circle,#2563EB33,transparent 70%)"></div>
<div class="kick" style="color:#7FA8FF">WHATSAPP TEKLİF TUZAĞI</div>
<div class="h" style="position:absolute;left:84px;right:84px;top:140px;font-size:88px;line-height:1.05">Hasta fiyattan değil, <span style="color:#7FA8FF">belirsizlikten</span> kaçar.</div>
<div style="position:absolute;left:84px;top:520px;font-size:24px;letter-spacing:.14em;color:#9DB2D3;font-weight:600">TEK SATIR TEKLİF (KURGUSAL)</div>
<div style="position:absolute;left:84px;top:560px;width:620px;background:#E8EDF4;color:#1B2A44;border-radius:28px 28px 28px 6px;padding:34px 40px;font-size:36px;line-height:1.35;box-shadow:0 20px 50px #0007">Üç implant için toplam tutar aşağıdadır. Ödeme seçenekleri için yazın.</div>
<svg style="position:absolute;left:84px;top:790px" width="900" height="90"><path d="M20 10 C20 70 60 70 120 70 L760 70" stroke="#2563EB" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M745 52 L775 70 L745 88" stroke="#2563EB" stroke-width="5" fill="none" stroke-linecap="round"/></svg>
<div style="position:absolute;left:84px;top:900px;width:912px;background:#F7FAFC;color:#0B1D3A;border-radius:28px;padding:38px 44px;box-shadow:0 24px 60px #0008">
 <div class="h" style="font-size:44px;font-weight:600">Aşama aşama plan</div>
 <div style="display:flex;gap:16px;margin-top:22px;font-size:30px;font-weight:600">
  <span style="background:#DCE8FF;color:#16325B;border-radius:40px;padding:10px 24px">Neden?</span><span style="background:#DCE8FF;color:#16325B;border-radius:40px;padding:10px 24px">Hangi aşamalar?</span><span style="background:#DCE8FF;color:#16325B;border-radius:40px;padding:10px 24px">Neleri kapsar?</span></div>
</div>
{foot('#F7FAFC','#7FA8FF')}</body></html>'''

# Post2 EN: trust bridge. Ice ground, navy text, sand/ocean accent (Palette E light)
steps=[('01','Clarity','Can they follow the plan?'),('02','Professionalism','Does it look like a serious clinic?'),('03','Visual proof','Can they see what is planned?'),('04','Booking','Only now do they plan the trip.')]
nodes=''.join(f'<div style="position:relative;padding-left:130px;height:150px"><div style="position:absolute;left:0;top:0;width:96px;height:96px;border-radius:50%;background:{"#0F2942" if i<3 else "#D97706"};color:#FBF9F5;display:flex;align-items:center;justify-content:center;font-family:Fraunces,serif;font-weight:800;font-size:38px">{n}</div><div class="h" style="font-size:46px;font-weight:600;color:#0F2942">{t}</div><div style="font-size:30px;color:#4B5B70;margin-top:6px">{d}</div></div>' for i,(n,t,d) in enumerate(steps))
P2=f'''<html><head><meta charset="utf-8">{FONTS}{BASE}</head><body style="background:#FBF9F5;color:#0F2942">
<div class="kick" style="color:#0284C7">THE TRUST BRIDGE</div>
<div class="h" style="position:absolute;left:84px;right:84px;top:140px;font-size:80px;line-height:1.05">International patients judge a clinic before they ever land.</div>
<div style="position:absolute;left:84px;right:84px;top:520px">
 <div style="position:absolute;left:47px;top:48px;width:4px;height:470px;background:#BFD4E6"></div>{nodes}</div>
{foot('#0F2942','#0284C7')}</body></html>'''

# Post3 TR: coordinator time. Navy ground, teal accent (Palette C on navy)
P3=f'''<html><head><meta charset="utf-8">{FONTS}{BASE}</head><body style="background:#0B1D3A;color:#F7FAFC">
<div class="kick" style="color:#2DD4BF">KOORDİNATÖR ZAMANI</div>
<div class="h" style="position:absolute;left:84px;right:84px;top:140px;font-size:86px;line-height:1.05">Aynı açıklamayı her hasta için yeniden mi yazıyorsunuz?</div>
<div style="position:absolute;left:84px;top:560px;width:430px;height:430px;border-radius:28px;border:3px dashed #3C557E;padding:36px">
 <div style="font-size:24px;letter-spacing:.14em;color:#9DB2D3;font-weight:600">ÖNCE (KURGUSAL)</div>
 <div style="margin-top:26px;font-size:34px;line-height:1.35;color:#C9D6EA">Her hasta için ayrı mesaj, ayrı belge, aynı sorular.</div></div>
<div style="position:absolute;left:566px;top:560px;width:430px;height:430px;border-radius:28px;background:#F7FAFC;color:#0B1D3A;padding:36px;box-shadow:0 24px 60px #0008">
 <div style="font-size:24px;letter-spacing:.14em;color:#0D9488;font-weight:600">SONRA</div>
 <div style="margin-top:26px;font-size:34px;line-height:1.35">Bir kez kurulan plan yapısı, her hastaya kendi diliyle.</div></div>
<div style="position:absolute;left:84px;right:84px;top:1060px;font-size:32px;color:#C9D6EA">Örnek bir plan görmek için DM ile ulaşın.</div>
{foot('#F7FAFC','#2DD4BF')}</body></html>'''

async def main(which):
    items={'1':('tp-2026-12-16-tr-post1-whatsapp-a',P1),'2':('tp-2026-12-16-en-post2-trustbridge-e',P2),'3':('tp-2026-12-16-tr-post3-timemath-c',P3)}
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':1080,'height':1350})
        for k in which:
            n,h=items[k]; pathlib.Path(n+'.html').write_text(h,encoding='utf-8')
            await pg.goto('file://'+str(pathlib.Path(n+'.html').resolve())); await pg.wait_for_timeout(1200)
            await pg.screenshot(path='out/'+n+'.png')
        await b.close()
asyncio.run(main(sys.argv[1:] or ['1','2','3']))
