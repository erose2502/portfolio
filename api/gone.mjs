/* Answers retired addresses with "410 Gone", so search engines drop them
   sooner than they would after a redirect. Wired up in vercel.json. */

const PAGE = `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<title>Page removed | Elijah Rose</title>
<meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/images/favicon.png" type="image/png" sizes="32x32">
<script>try{if(localStorage.getItem('er-theme')==='light')document.documentElement.setAttribute('data-theme','light')}catch(e){}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400..700&family=Instrument+Serif:ital@0;1&display=swap">
<style>
*{box-sizing:border-box;margin:0}
html{--bg:#07080D;--ink:#F4F3EF;--glow:rgba(86,70,255,.34);color-scheme:dark}
html[data-theme="light"]{--bg:#F3F2F7;--ink:#101114;--glow:rgba(120,100,255,.24);color-scheme:light}
body{min-height:100vh;min-height:100svh;display:grid;place-content:center;justify-items:center;gap:32px;padding:32px 20px;text-align:center;color:var(--ink);background:radial-gradient(60vmax 44vmax at 50% 0,var(--glow),transparent 72%) var(--bg);font-family:'Instrument Sans',system-ui,sans-serif}
h1{font:400 clamp(44px,8vw,84px)/1.1 'Instrument Serif',Georgia,serif;letter-spacing:-.02em}
a{display:inline-flex;align-items:center;min-height:56px;padding:0 28px;border-radius:999px;background:#1B3BFF;color:#fff;font-size:16px;font-weight:600;text-decoration:none}
a:hover{background:#3350FF}
a:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
</style>
</head>
<body>
<h1>This page was <em>removed.</em></h1>
<a href="/">Go to the home page</a>
</body>
</html>`;

export function GET(){
  return new Response(PAGE, { status: 410, headers: {
    'content-type': 'text/html; charset=utf-8',
    'x-robots-tag': 'noindex',
    'cache-control': 'public, max-age=0, must-revalidate'
  } });
}
export const HEAD = () => new Response(null, { status: 410, headers: { 'x-robots-tag': 'noindex' } });
