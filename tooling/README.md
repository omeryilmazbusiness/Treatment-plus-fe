# Instagram post renderer (Treatment Plus)
Designs are HTML (1080x1350 posts, 1080x1920 stories) rendered to PNG with Playwright + /usr/bin/google-chrome (args --no-sandbox).
Fonts: Fraunces (headlines) + Inter (body) from Google Fonts. Footer: logo.svg + "Treatment Plus" + @treatmentpluscom.
build.py shows three finished layouts (document callouts, 2x2 grid, myth vs fact). Copy and adapt per day; keep the logo.svg next to the HTML.
Output PNGs go to social/YYYY-MM-DD/ on branch social-assets; Metricool reads them from
https://raw.githubusercontent.com/omeryilmazbusiness/treatment-plus-fe/social-assets/social/YYYY-MM-DD/<file>.png
