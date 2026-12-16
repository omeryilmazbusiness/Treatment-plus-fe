import asyncio, pathlib, sys
from playwright.async_api import async_playwright
F='<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;500;600;700;800&display=swap" rel="stylesheet">'
CSS='''<style>*{box-sizing:border-box;margin:0;padding:0}html,body{width:1080px;height:1350px}
body{font-family:Montserrat,sans-serif;position:relative;overflow:hidden;color:#fff;background:#0B1D3A}
.bg{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 55%,#16325B 0%,#0B1D3A 55%,#071225 100%)}
.thin{font-weight:300;letter-spacing:.04em}.bold{font-weight:800}
.chip{display:inline-block;padding:2px 22px 6px;border-radius:12px;color:#fff}
.foot{position:absolute;left:80px;right:80px;bottom:60px;display:flex;align-items:center;justify-content:space-between}
.foot .l{display:flex;align-items:center;gap:16px;font-weight:700;font-size:28px}.foot img{width:52px;height:52px}
.foot .r{font-size:22px;letter-spacing:.28em;font-weight:500;color:#9DB6DE}
.rule{width:92px;height:5px;border-radius:3px}
</style>'''
def foot(r): return f'<div class="foot"><div class="l"><img src="logo.svg">Treatment Plus</div><div class="r">{r}</div></div>'

# EN 15:00  - real laptop mockup
EN=f'''<html><head><meta charset="utf-8">{F}{CSS}</head><body><div class="bg"></div>
<div style="position:absolute;left:80px;right:80px;top:96px">
 <div class="thin" style="font-size:50px;line-height:1.15">Show patients the plan,</div>
 <div class="bold" style="font-size:84px;line-height:1.1;margin-top:10px">not just <span class="chip" style="background:#2563EB">the price.</span></div>
 <div class="rule" style="background:#2563EB;margin-top:34px"></div>
 <div style="font-size:30px;line-height:1.45;color:#C6D4EC;margin-top:30px;max-width:860px;font-weight:500">A visual, clinic-branded treatment plan answers <b style="color:#fff">why</b> before <b style="color:#fff">how much</b>.</div>
</div>
<div style="position:absolute;left:40px;right:40px;top:620px;height:580px;display:flex;justify-content:center;align-items:center">
 <img src="laptop_en.png" style="height:580px;-webkit-mask-image:radial-gradient(ellipse 100% 100% at 50% 50%,#000 88%,transparent 100%);mask-image:radial-gradient(ellipse 100% 100% at 50% 50%,#000 88%,transparent 100%);mix-blend-mode:lighten"></div>
{foot('ISTANBUL · TURKEY')}</body></html>'''

# TR 19:00 - real 3D tooth render from the product
TR=f'''<html><head><meta charset="utf-8">{F}{CSS}</head><body><div class="bg"></div>
<div style="position:absolute;left:80px;right:80px;top:96px">
 <div class="thin" style="font-size:50px;line-height:1.15">Planı <span class="chip bold" style="background:#0D9488;font-size:62px">3D</span> görmek,</div>
 <div class="bold" style="font-size:80px;line-height:1.1;margin-top:14px">anlamayı kolaylaştırır.</div>
 <div class="rule" style="background:#2DD4BF;margin-top:32px"></div>
 <div style="font-size:30px;line-height:1.45;color:#C6D4EC;margin-top:28px;max-width:820px;font-weight:500">Bulguları ve aşamaları 360° döndürülebilir modelde gösterin.</div>
</div>
<div style="position:absolute;left:0;right:0;top:520px;height:600px;display:flex;justify-content:center">
 <img src="tooth.png" style="height:600px;mix-blend-mode:lighten;-webkit-mask-image:radial-gradient(closest-side,#000 72%,transparent 100%);mask-image:radial-gradient(closest-side,#000 72%,transparent 100%)"></div>
<div style="position:absolute;left:80px;bottom:150px;font-size:26px;font-weight:600;color:#C6D4EC">Örnek plan için <span style="color:#2DD4BF">DM ile ulaşın.</span></div>
{foot('İSTANBUL · TÜRKİYE')}</body></html>'''

async def main():
    items={'en':('tp-2026-12-16-en-post2-realmockup-v3en',EN),'tr':('tp-2026-12-16-tr-post3-3dtooth-v2',TR)}
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':1080,'height':1350})
        for k in (sys.argv[1:] or items):
            n,h=items[k]; pathlib.Path(n+'.html').write_text(h,encoding='utf-8')
            await pg.goto('file://'+str(pathlib.Path(n+'.html').resolve())); await pg.wait_for_timeout(1500)
            await pg.screenshot(path='out/'+n+'.png')
        await b.close()
asyncio.run(main())
