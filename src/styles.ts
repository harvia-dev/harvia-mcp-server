// Shared stylesheet for the HTML surfaces (setup, revoke, OAuth login/callback).
// Presentation only — no page behaviour depends on anything in here.
//
// Follows the Harvia Labs style guide: dark warm palette, square corners,
// Montserrat for structure, Noto Sans for reading and for every button.
//
// The legacy token names from the previous light theme are kept as aliases at
// the bottom of :root. Inline styles in the page templates may still
// reference them, so they must keep resolving.

export const STYLESHEET = `
*{box-sizing:border-box;margin:0;padding:0}

:root{
  /* Brand */
  --harvia-red:#ED1C24;
  --deep-red:#C01718;
  --natural-white:#FEFCF3;
  --harvia-orange:#FF6000;
  --harvia-yellow:#FFC000;

  /* Surfaces */
  --bg-0:#0a0405;
  --bg-1:#120608;
  --bg-2:#1a0a0c;
  --line:rgba(255,255,255,.08);
  --line-strong:rgba(255,255,255,.16);

  /* Text */
  --text:#FEFCF3;
  --text-muted:rgba(254,252,243,.65);
  --text-dim:rgba(254,252,243,.45);

  /* Type */
  --font-display:'Montserrat',sans-serif;
  --font-body:'Noto Sans',sans-serif;

  /* Metrics */
  --container:1400px;
  --column:600px;
  --gutter:clamp(16px,3vw,32px);
  --section-pad:clamp(70px,8vw,120px);
  --radius:2px;
  --header-h:72px;

  /* Legacy aliases — see file header. Do not remove. */
  --red:var(--harvia-red);
  --text2:var(--text-muted);
  --white:var(--bg-2);
  --cream:var(--bg-1);
  --bg:rgba(255,255,255,.03);
  --warm-gray:rgba(255,255,255,.05);
  --light-gray:var(--line-strong);
  --border:var(--line);
  --near-black:#000;
}

html{scroll-padding-top:var(--header-h);}

body{
  font-family:var(--font-body);
  font-weight:400;
  color:var(--text);
  /* Just the flat base here; the halo is a fixed layer, see body::before. */
  background:var(--bg-0);
  min-height:100vh;
  display:flex;
  flex-direction:column;
  -webkit-font-smoothing:antialiased;
}

/* The same background as the harvialabs.com home page: one fixed red halo,
   low-left, that the page scrolls over, plus a short bg-0 wash along the top
   so the light never draws a seam against the solid header. A fixed
   pseudo-element rather than background-attachment:fixed, which iOS Safari
   does not render reliably. Keep in step with body::before in the
   harvia-labs repo's styles.css. */
body::before{
  content:'';
  position:fixed;inset:0;
  z-index:-1;
  pointer-events:none;
  background:
    linear-gradient(to bottom,var(--bg-0) 0%,rgba(10,4,5,0) 100%),
    radial-gradient(ellipse 105% 62% at 22% 46%,
      rgba(237,28,36,.44) 0%,
      rgba(219,26,29,.34) 20%,
      rgba(184,22,22,.23) 38%,
      rgba(126,17,16,.12) 58%,
      rgba(64,10,9,.04) 78%,
      transparent 100%);
  background-size:100% 180px,100% 100%;
  background-position:top center,center;
  background-repeat:no-repeat,no-repeat;
}

::selection{background:var(--harvia-red);color:var(--natural-white);}

h1,h2,h3{font-family:var(--font-display);font-weight:700;color:var(--text);}
h1{font-size:clamp(1.75rem,4vw,2.6rem);line-height:1.1;letter-spacing:-.03em;}
strong{font-weight:600;color:var(--text);}
a{color:var(--harvia-red);}
a:hover{color:var(--deep-red);}
code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;}

/* ---------------------------------------------------------------- header */

.site-header{
  position:fixed;top:0;left:0;right:0;z-index:100;
  height:var(--header-h);
  background:var(--bg-0);
  border-bottom:1px solid transparent;
  display:flex;align-items:center;
  padding:0 var(--gutter);
  overflow:visible;
  transition:border-color .2s;
}
/* Fading in waits out the logo's .35s shrink: until it lands at 72px it
   overhangs this edge, and a hairline across the wordmark looks broken.
   Fading out is immediate, so the line is gone before the logo grows back. */
.site-header.is-scrolled{border-bottom-color:var(--line);transition-delay:.3s;}

/* Same Harvia Labs logo and behaviour as the harvialabs.com header: anchored
   to the top, 96px tall so it hangs 24px below the 72px bar, shrinking to
   the bar's height once the page scrolls. */
.logo-link{display:inline-flex;align-self:flex-start;flex-shrink:0;line-height:0;transition:opacity .2s;}
.logo-link:hover{opacity:.85;}
.logo{display:block;height:96px;width:auto;transition:height .35s ease;}
.site-header.is-scrolled .logo{height:var(--header-h);}

.header-action{margin-left:auto;}

/* ---------------------------------------------------------------- layout */

main{
  flex:1;
  width:100%;
  padding:calc(var(--header-h) + 48px) var(--gutter) 64px;
  display:flex;flex-direction:column;align-items:center;
}
.column{width:100%;max-width:var(--column);}

/* --------------------------------------------------------------- buttons */

/* Two styles only — solid red for actions, ghost for everything else.
   Noto Sans 500, sentence case, never uppercase, never Montserrat. */
.btn{
  display:inline-flex;align-items:center;justify-content:center;gap:.4rem;
  font-family:var(--font-body);font-weight:500;font-size:.85rem;line-height:1;
  padding:.7rem 1.1rem;
  border:2px solid transparent;border-radius:var(--radius);
  cursor:pointer;text-decoration:none;
  transition:background-color .15s,color .15s,border-color .15s;
}
.btn-primary{background:var(--harvia-red);border-color:var(--harvia-red);color:var(--natural-white);}
.btn-primary:hover{background:var(--deep-red);border-color:var(--deep-red);color:var(--natural-white);}
.btn-ghost{background:transparent;border-color:var(--line-strong);color:var(--text);}
.btn-ghost:hover{background:var(--natural-white);border-color:var(--natural-white);color:var(--bg-0);}
.btn-sm{font-size:.78rem;padding:.5rem .8rem;}
.btn:focus-visible,.copy-btn:focus-visible,.revoke-btn:focus-visible,.forgot-btn:focus-visible{
  outline:2px solid var(--harvia-red);outline-offset:2px;
}
/* Transient "copied" state — the .ok class is toggled by copyText(). */
.btn.ok{background:transparent;border-color:var(--harvia-red);color:var(--harvia-red);}

/* ----------------------------------------------------------------- cards */

.card{
  background:var(--bg-2);
  border:1px solid var(--line);
  border-radius:var(--radius);
  width:100%;
  overflow:hidden;
}
.card-body{padding:1.75rem 1.5rem;}

/* ----------------------------------------------------------------- steps */

.steps{list-style:none;padding:0;margin:0;}
.steps li{
  display:flex;gap:.75rem;
  font-size:.85rem;color:var(--text-muted);line-height:1.55;
  padding:.3rem 0;
}
/* Square chips, not circles — the palette is square-cornered throughout. */
.step-num{
  flex-shrink:0;
  display:flex;align-items:center;justify-content:center;
  font-family:var(--font-display);font-weight:700;
  border-radius:var(--radius);
}
.step-num{width:20px;height:20px;background:var(--harvia-red);color:var(--natural-white);font-size:.68rem;margin-top:.15rem;}
/* ------------------------------------------------------------------ copy */

.copy-btn{
  flex-shrink:0;
  background:transparent;
  border:1px solid var(--line-strong);border-radius:var(--radius);
  padding:.35rem .7rem;
  font-family:var(--font-body);font-weight:500;font-size:.75rem;line-height:1;
  color:var(--text);cursor:pointer;
  transition:background-color .15s,color .15s,border-color .15s;
}
.copy-btn:hover{background:var(--natural-white);border-color:var(--natural-white);color:var(--bg-0);}
.copy-btn.ok{background:transparent;border-color:var(--harvia-red);color:var(--harvia-red);}

/* ------------------------------------------------------- prose and notes */

.subtitle{font-size:.9rem;color:var(--text-muted);line-height:1.6;}
.tagline,.alt-label{
  font-family:var(--font-display);font-weight:700;
  font-size:.7rem;letter-spacing:.1em;text-transform:uppercase;
  color:var(--text-dim);
}
.hint{font-size:.78rem;color:var(--text-dim);line-height:1.6;}
.divider{display:flex;align-items:center;gap:1rem;width:100%;}
/* Without a label the gap would show as a break in the middle of the rule. */
.divider:empty{gap:0;}
.divider::before,.divider::after{content:'';flex:1;height:1px;background:var(--line);}
.divider span{
  font-family:var(--font-display);font-weight:600;
  font-size:.7rem;letter-spacing:.1em;text-transform:uppercase;
  color:var(--text-dim);
}

/* ----------------------------------------------------------------- forms */

label{
  display:block;
  font-family:var(--font-body);font-weight:500;
  font-size:.8rem;letter-spacing:.1em;text-transform:uppercase;
  color:var(--text-muted);
  margin:1.25rem 0 .4rem;
}
input{
  width:100%;
  padding:.75rem .85rem;
  background:var(--bg-2);
  border:1px solid var(--line-strong);
  border-radius:var(--radius);
  /* 1rem minimum — anything smaller makes iOS Safari zoom on focus. */
  font-family:var(--font-body);font-size:1rem;
  color:var(--text);
  transition:border-color .15s;
}
input::placeholder{color:var(--text-dim);}
input:focus{outline:2px solid var(--harvia-red);outline-offset:0;border-color:var(--harvia-red);}
.error-msg{
  background:rgba(237,28,36,.1);
  border:1px solid rgba(237,28,36,.5);
  border-radius:var(--radius);
  padding:.7rem .95rem;
  font-size:.825rem;color:var(--text);
  margin-top:1rem;
}
.forgot-btn{
  display:block;
  background:none;border:none;padding:0;margin-top:.6rem;
  font-family:var(--font-body);font-size:.78rem;
  color:var(--text-dim);text-decoration:underline;cursor:pointer;
}
.forgot-btn:hover{color:var(--text);}
/* Toggled by the inline handler in setup.ts / oauth.ts — keep both states. */
.forgot-info{
  display:none;
  margin-top:.7rem;
  background:rgba(255,255,255,.04);
  border:1px solid var(--line);
  border-radius:var(--radius);
  padding:.7rem .95rem;
  font-size:.825rem;color:var(--text-muted);line-height:1.6;
}
.forgot-info.open{display:block;}

/* ----------------------------------------------------------------- table */

table{width:100%;border-collapse:collapse;}
th{
  text-align:left;
  font-family:var(--font-display);font-weight:700;
  font-size:.68rem;letter-spacing:.1em;text-transform:uppercase;
  color:var(--text-dim);
  background:rgba(255,255,255,.03);
  padding:.7rem 1rem;
  border-bottom:1px solid var(--line);
}
td{
  padding:.75rem 1rem;
  border-bottom:1px solid var(--line);
  vertical-align:middle;
  font-size:.825rem;color:var(--text);
}
tr:last-child td{border-bottom:none;}
.revoke-btn{
  background:transparent;
  border:1px solid var(--line-strong);border-radius:var(--radius);
  padding:.4rem .7rem;
  font-family:var(--font-body);font-weight:500;font-size:.75rem;line-height:1;
  color:var(--text);cursor:pointer;
  transition:background-color .15s,color .15s,border-color .15s;
}
.revoke-btn:hover{background:var(--harvia-red);border-color:var(--harvia-red);color:var(--natural-white);}
/* ---------------------------------------------------------------- footer */

.site-footer{background:var(--bg-1);border-top:1px solid var(--line);}
.footer-row{
  display:flex;align-items:center;justify-content:space-between;gap:1.25rem;
  padding:24px var(--gutter);
  max-width:var(--container);margin:0 auto;
}
.footer-logo-crop{display:block;width:40px;height:40px;overflow:hidden;flex-shrink:0;}
.footer-logo{display:block;width:42.2px;height:42.2px;margin:-1.22px 0 0 -1.11px;}
.footer-meta{
  display:flex;align-items:center;flex-wrap:wrap;gap:.4rem 1rem;
  font-size:.85rem;color:var(--text-dim);
}
.footer-meta a{color:var(--text-dim);text-decoration:none;}
.footer-meta a:hover{color:var(--text);}

/* ------------------------------------------------------------ responsive */

@media (max-width:720px){
  main{padding:calc(var(--header-h) + 32px) var(--gutter) 48px;}
  /* On phones the logo sits flush in the top-left corner at the bar's
     height and never changes size on scroll, as on harvialabs.com. */
  .logo-link{align-self:center;margin-left:calc(-1 * var(--gutter));}
  .logo,.site-header.is-scrolled .logo{height:var(--header-h);}
  .card-body{padding:1.4rem 1.15rem;}
  .footer-row{flex-direction:column;align-items:flex-start;gap:1rem;}
  .footer-meta{font-size:.8rem;}
  th,td{padding:.65rem .8rem;}
}

/* No blanket prefers-reduced-motion rule on purpose: a global
   transition override is what broke the Labs hero rotator on iOS, and
   everything animated here is a .15s hover fade with nothing to disable. */
`;
