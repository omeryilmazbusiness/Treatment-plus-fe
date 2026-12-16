import asyncio, sys, pathlib
from playwright.async_api import async_playwright
FONTS='<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">'
BASE='''<style>*{box-sizing:border-box;margin:0;padding:0}html,body{width:1080px;height:1350px}
body{font-family:Inter,sans-serif;position:relative;overflow:hidden}
.h{font-family:Fraunces,serif;font-weight:800;letter-spacing:-0.02em}
.foot{position:absolute;left:84px;right:84px;bottom:64px;display:flex;align-items:center;justify-content:space-between;font-size:28px;font-weight:600}
.foot .l{display:flex;align-items:center;gap:18px}.foot img{width:52px;height:52px}
</style>'''
def foot(c1,c2): return f'<div class="foot"><div class="l"><img src="logo.svg"><span style="color:{c1}">Treatment Plus</span></div><span style="color:{c2}">@treatmentpluscom</span></div>'

A=f'''<html><head><meta charset="utf-8">{FONTS}{BASE}</head><body style="background:#101C2C;color:#EEF3F1">
<div style="position:absolute;right:-180px;top:-180px;width:560px;height:560px;border-radius:50%;background:radial-gradient(circle,#4FB89A33,transparent 70%)"></div>
<div style="position:absolute;left:84px;top:84px;font-size:26px;letter-spacing:.2em;color:#4FB89A;font-weight:600">PLAN ANATOMİSİ</div>
<div class="h" style="position:absolute;left:84px;right:84px;top:150px;font-size:98px;line-height:1.04">Plan belgesi, fiyat listesi <span style="color:#4FB89A">değildir.</span></div>
<div style="position:absolute;left:84px;top:460px;width:560px;height:676px;background:#EEF3F1;border-radius:28px;padding:48px;box-shadow:0 30px 80px #0008">
 <div style="height:22px;width:60%;background:#101C2C;border-radius:6px"></div>
 <div style="margin-top:34px;height:12px;background:#C9D3D6;border-radius:6px"></div><div style="margin-top:16px;height:12px;width:88%;background:#C9D3D6;border-radius:6px"></div>
 <div style="margin-top:40px;height:80px;border-radius:14px;border:3px solid #4FB89A;background:#4FB89A1f"></div>
 <div style="margin-top:30px;height:12px;background:#C9D3D6;border-radius:6px"></div><div style="margin-top:14px;height:12px;width:76%;background:#C9D3D6;border-radius:6px"></div>
 <div style="margin-top:34px;height:80px;border-radius:14px;border:3px solid #4FB89A;background:#4FB89A1f"></div>
 <div style="margin-top:30px;height:12px;background:#C9D3D6;border-radius:6px"></div><div style="margin-top:14px;height:12px;width:64%;background:#C9D3D6;border-radius:6px"></div>
 <div style="margin-top:34px;height:80px;border-radius:14px;border:3px solid #4FB89A;background:#4FB89A1f"></div>
</div>
<svg style="position:absolute;left:0;top:0" width="1080" height="1350">
 <g stroke="#4FB89A" stroke-width="3" fill="#4FB89A"><line x1="600" y1="684" x2="700" y2="684"/><circle cx="600" cy="684" r="9"/>
 <line x1="600" y1="866" x2="700" y2="866"/><circle cx="600" cy="866" r="9"/><line x1="600" y1="1048" x2="700" y2="1048"/><circle cx="600" cy="1048" r="9"/></g></svg>
<div class="h" style="position:absolute;left:720px;top:656px;font-size:44px;font-weight:600">Aşamalar</div>
<div class="h" style="position:absolute;left:720px;top:836px;font-size:44px;font-weight:600">Kapsam</div>
<div class="h" style="position:absolute;left:720px;top:1020px;font-size:44px;font-weight:600">Süreç</div>
<div style="position:absolute;left:720px;top:1100px;font-size:26px;color:#9FB3BA">Kurgusal örnek</div>
{foot('#EEF3F1','#4FB89A')}</body></html>'''

B=f'''<html><head><meta charset="utf-8">{FONTS}{BASE}</head><body style="background:#F1EBE2;color:#222">
<div style="position:absolute;left:84px;top:84px;font-size:26px;letter-spacing:.2em;color:#C4573A;font-weight:600">THE FOUR QUESTIONS</div>
<div class="h" style="position:absolute;left:84px;right:84px;top:140px;font-size:76px;line-height:1.05">Every treatment plan should answer four questions.</div>
<div style="position:absolute;left:84px;right:84px;top:430px;display:grid;grid-template-columns:1fr 1fr;gap:28px">
 <div style="background:#222;color:#F1EBE2;border-radius:26px;padding:34px;height:340px"><div class="h" style="font-size:96px;color:#C4573A;line-height:1">01</div><div class="h" style="font-size:38px;margin-top:20px;font-weight:600">What is done?</div><div style="font-size:26px;margin-top:10px;color:#CFC6B8">Each procedure, in plain words.</div></div>
 <div style="background:#C4573A;color:#F1EBE2;border-radius:26px;padding:34px;height:340px"><div class="h" style="font-size:96px;line-height:1">02</div><div class="h" style="font-size:38px;margin-top:20px;font-weight:600">Why this order?</div><div style="font-size:26px;margin-top:10px;color:#F6DCCF">The logic behind each stage.</div></div>
 <div style="background:#E4DACB;border-radius:26px;padding:34px;height:340px"><div class="h" style="font-size:96px;color:#C4573A;line-height:1">03</div><div class="h" style="font-size:38px;margin-top:20px;font-weight:600">What is included?</div><div style="font-size:26px;margin-top:10px;color:#5b5348">Scope, written down clearly.</div></div>
 <div style="background:#fff;border:3px solid #222;border-radius:26px;padding:34px;height:340px"><div class="h" style="font-size:96px;color:#C4573A;line-height:1">04</div><div class="h" style="font-size:38px;margin-top:20px;font-weight:600">What happens next?</div><div style="font-size:26px;margin-top:10px;color:#5b5348">The patient's path, step by step.</div></div>
</div>
<div style="position:absolute;left:84px;right:84px;top:1176px;font-size:32px;font-weight:500">Open your last quote. Can it answer all four?</div>
{foot('#222','#C4573A')}</body></html>'''

C=f'''<html><head><meta charset="utf-8">{FONTS}{BASE}</head><body style="background:#23245A;color:#EEF0F8">
<div style="position:absolute;left:84px;top:84px;font-size:26px;letter-spacing:.2em;color:#F0A21B;font-weight:600">MİT VE GERÇEK</div>
<div style="position:absolute;left:84px;right:84px;top:170px;height:340px;border-radius:30px;border:3px dashed #8E90C8;padding:50px">
 <div style="font-size:30px;font-weight:600;letter-spacing:.14em;color:#B6B8E0">MİT</div>
 <div class="h" style="font-size:72px;line-height:1.08;margin-top:22px;color:#B6B8E0;font-weight:600;text-decoration:line-through;text-decoration-color:#F0A21B;text-decoration-thickness:4px">Hasta yalnızca rakama bakar.</div></div>
<div style="position:absolute;left:84px;right:84px;top:550px;height:500px;border-radius:30px;background:#F0A21B;color:#23245A;padding:50px">
 <div style="font-size:30px;font-weight:600;letter-spacing:.14em">GERÇEK</div>
 <div class="h" style="font-size:72px;line-height:1.08;margin-top:22px">Rakamın neyi kapsadığını da görmek ister.</div></div>
<div style="position:absolute;left:84px;right:84px;top:1100px;font-size:30px;font-weight:500;color:#DADCF0">Örnek planlar için DM ile ulaşın.</div>
{foot('#EEF0F8','#F0A21B')}</body></html>'''

async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':1080,'height':1350})
        for name,html in [('tp-2026-12-16-tr-post1-doc-p8',A),('tp-2026-12-16-en-post2-grid-p9',B),('tp-2026-12-16-tr-post3-mit-p10',C)]:
            pathlib.Path(name+'.html').write_text(html,encoding='utf-8')
            await pg.goto('file://'+str(pathlib.Path(name+'.html').resolve()))
            await pg.wait_for_timeout(1500)
            await pg.screenshot(path='out/'+name+'.png')
        await b.close()
asyncio.run(main())
