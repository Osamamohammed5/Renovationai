/* ═══════════════════════════════════════════
   FinishAI — script.js  (v3)
   ═══════════════════════════════════════════ */

const WA_NUMBER = '201110848682';

/* ══════════════════════════
   WELCOME SCREEN
══════════════════════════ */
(function initWelcome() {
  const screen = document.getElementById('welcomeScreen');
  if (!screen) return;

  // Spawn particles
  const particlesEl = screen.querySelector('.ws-particles');
  for (let i = 0; i < 24; i++) {
    const p = document.createElement('div');
    p.className = 'ws-particle';
    const size = Math.random() * 4 + 2;
    p.style.cssText = `width:${size}px;height:${size}px;left:${Math.random()*100}%;bottom:${Math.random()*35}%;--dur:${(Math.random()*3+2).toFixed(1)}s;--delay:${(Math.random()*2.5).toFixed(1)}s;`;
    particlesEl.appendChild(p);
  }

  document.body.style.overflow = 'hidden';
  setTimeout(() => {
    screen.classList.add('hide');
    document.body.style.overflow = '';
  }, 3700);
})();

/* ══════════════════════════
   INTERSECTION OBSERVER
   — step cards + reveal els
══════════════════════════ */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('vis');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.step-card, .reveal, .gallery-card, .testimonial-card, .pricing-card').forEach(el => io.observe(el));

/* ══════════════════════════
   ANIMATED COUNTERS
══════════════════════════ */
const counterObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el     = e.target;
    const target = +el.dataset.target;
    const suffix = el.dataset.suffix || '';
    let current  = 0;
    const step   = Math.ceil(target / 60);
    const tick   = setInterval(() => {
      current = Math.min(current + step, target);
      el.innerHTML = current + '<span>' + suffix + '</span>';
      if (current >= target) clearInterval(tick);
    }, 28);
    counterObs.unobserve(el);
  });
}, { threshold: 0.5 });

document.querySelectorAll('.counter').forEach(el => counterObs.observe(el));

/* ══════════════════════════
   STYLES DATA
══════════════════════════ */
const STYLES = [
  { id:'modern',  ar:'مودرن',   en:'Modern',    colors:['#F5F5F5','#2C2C2C','#B0BEC5'], ov:'rgba(30,30,50,0.25)' },
  { id:'classic', ar:'كلاسيك',  en:'Classic',   colors:['#F5E6D0','#8B6914','#FFF8E1'], ov:'rgba(180,140,60,0.2)' },
  { id:'minimal', ar:'مينيمال', en:'Minimal',   colors:['#FFFFFF','#E0E0E0','#9E9E9E'], ov:'rgba(250,250,250,0.12)' },
  { id:'nordic',  ar:'نورديك',  en:'Nordic',    colors:['#F0EDE8','#9CA3AF','#D1D5DB'], ov:'rgba(200,210,220,0.2)' },
  { id:'luxury',  ar:'لاكشري',  en:'Luxury',    colors:['#111','#C9A84C','#222'],        ov:'rgba(10,10,20,0.35)' },
  { id:'earthy',  ar:'تراثي',   en:'Earthy',    colors:['#C4956A','#8B4513','#DEB887'], ov:'rgba(180,120,60,0.22)' },
  { id:'navy',    ar:'نيفي',    en:'Navy Blue', colors:['#050E2B','#1B3FE4','#4D6FFF'], ov:'rgba(10,30,100,0.28)' },
  { id:'boho',    ar:'بوهيمي',  en:'Boho',      colors:['#E07B54','#F2C46D','#A0785A'], ov:'rgba(200,100,60,0.2)' },
];

const grid = document.getElementById('stylesGrid');
STYLES.forEach(s => {
  const c = document.createElement('div');
  c.className = 'style-card';
  c.dataset.id = s.id;
  c.innerHTML = `
    <div class="sc-dots">${s.colors.map(x=>`<div class="sc-dot" style="background:${x}"></div>`).join('')}</div>
    <h4>${s.ar}</h4><div class="sc-en">${s.en}</div>`;
  c.onclick = () => {
    document.querySelectorAll('.style-card').forEach(x => x.classList.remove('sel'));
    c.classList.add('sel');
    selStyle = s;
    document.getElementById('previewOverlay').style.cssText = `background:${s.ov};mix-blend-mode:multiply`;
    document.getElementById('genWrap').classList.add('show');
  };
  grid.appendChild(c);
});

/* ══════════════════════════
   STATE
══════════════════════════ */
let selStyle = null, imgData = null, currentService = '';

/* ══════════════════════════
   UPLOAD
══════════════════════════ */
const uZone  = document.getElementById('uploadZone');
const fInput = document.getElementById('fileInput');

uZone.addEventListener('dragover',  e  => { e.preventDefault(); uZone.classList.add('drag'); });
uZone.addEventListener('dragleave', () => uZone.classList.remove('drag'));
uZone.addEventListener('drop', e => { e.preventDefault(); uZone.classList.remove('drag'); go(e.dataTransfer.files[0]); });
fInput.addEventListener('change', e => go(e.target.files[0]));

function go(file) {
  if (!file || !file.type.startsWith('image/')) return;
  const r = new FileReader();
  r.onload = e => {
    imgData = e.target.result;
    document.getElementById('previewImg').src  = imgData;
    document.getElementById('beforeImg').src   = imgData;
    uZone.style.display = 'none';
    document.getElementById('previewWrap').style.display = 'block';
    const sw = document.getElementById('stylesWrap');
    sw.classList.add('show');
    setTimeout(() => sw.classList.add('vis'), 60);
    document.getElementById('genWrap').classList.remove('show');
    document.getElementById('resultWrap').classList.remove('show');
    document.getElementById('aiBox').classList.remove('show');
    selStyle = null;
    document.querySelectorAll('.style-card').forEach(x => x.classList.remove('sel'));
  };
  r.readAsDataURL(file);
}

function resetAll() {
  uZone.style.display = '';
  document.getElementById('previewWrap').style.display = 'none';
  const sw = document.getElementById('stylesWrap');
  sw.classList.remove('show','vis');
  document.getElementById('genWrap').classList.remove('show');
  document.getElementById('resultWrap').classList.remove('show');
  document.getElementById('aiBox').classList.remove('show');
  document.getElementById('previewOverlay').style.cssText = '';
  fInput.value = '';
  imgData = null; selStyle = null;
}

function tryAgain() {
  document.getElementById('resultWrap').classList.remove('show');
  document.getElementById('aiBox').classList.remove('show');
  document.getElementById('genWrap').classList.add('show');
  document.querySelectorAll('.style-card').forEach(x => x.classList.remove('sel'));
  selStyle = null;
  document.getElementById('tool').scrollIntoView({ behavior:'smooth' });
}

/* ══════════════════════════
   GENERATE
══════════════════════════ */
async function generate() {
  if (!selStyle || !imgData) return;
  document.getElementById('genWrap').classList.remove('show');
  document.getElementById('loadWrap').classList.add('show');
  document.getElementById('resultWrap').classList.remove('show');

  const steps = ['ls1','ls2','ls3','ls4'];
  steps.forEach((id, i) => {
    setTimeout(() => {
      document.getElementById(id).classList.add('act');
      if (i > 0) document.getElementById(steps[i-1]).classList.remove('act');
      document.getElementById(steps[i-1] || id).classList.add('done');
    }, i * 1400);
  });

  const [desc] = await Promise.all([
    getDesc(selStyle),
    applyCanvas(selStyle)
  ]);

  setTimeout(() => {
    document.getElementById('loadWrap').classList.remove('show');
    steps.forEach(id => {
      document.getElementById(id).classList.remove('act','done');
    });
    document.getElementById('aiText').textContent = desc;
    document.getElementById('aiBox').classList.add('show');
    document.getElementById('resultWrap').classList.add('show');
    document.getElementById('resultWrap').scrollIntoView({ behavior:'smooth', block:'start' });
  }, 5800);
}

/* ══════════════════════════
   CANVAS EFFECT
══════════════════════════ */
async function applyCanvas(style) {
  return new Promise(res => {
    const cv  = document.getElementById('afterCanvas');
    const ctx = cv.getContext('2d');
    const img = new Image();
    img.onload = () => {
      cv.width = img.width; cv.height = img.height;
      ctx.drawImage(img, 0, 0);

      const blends = {
        modern:  [['rgba(30,30,60,0.28)','multiply']],
        classic: [['rgba(180,140,60,0.22)','overlay']],
        minimal: [['rgba(240,240,240,0.18)','screen']],
        nordic:  [['rgba(200,215,230,0.25)','screen']],
        luxury:  [['rgba(5,14,43,0.35)','multiply'],['rgba(201,168,76,0.12)','overlay']],
        earthy:  [['rgba(180,110,50,0.22)','overlay']],
        navy:    [['rgba(10,30,120,0.32)','multiply']],
        boho:    [['rgba(210,100,60,0.2)','overlay']],
      };
      (blends[style.id] || blends.modern).forEach(([col,blend]) => {
        ctx.globalCompositeOperation = blend;
        ctx.fillStyle = col;
        ctx.fillRect(0,0,cv.width,cv.height);
      });

      // vignette
      ctx.globalCompositeOperation = 'multiply';
      const g = ctx.createRadialGradient(cv.width/2,cv.height/2,cv.width*.15,cv.width/2,cv.height/2,cv.width*.85);
      g.addColorStop(0,'rgba(255,255,255,0)');
      g.addColorStop(1,'rgba(0,0,0,0.35)');
      ctx.fillStyle = g;
      ctx.fillRect(0,0,cv.width,cv.height);
      ctx.globalCompositeOperation = 'source-over';
      res();
    };
    img.src = imgData;
  });
}

/* ══════════════════════════
   AI DESCRIPTION (via proxy)
══════════════════════════ */
async function getDesc(style) {
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 350,
        messages:[{ role:'user', content:`أنت مصمم داخلي محترف. العميل اختار ستايل "${style.ar}" (${style.en}).\n\nاكتب فقرة احترافية مشوّقة (٣-٤ جمل) تصف: الألوان والخامات المقترحة، نوع الأثاث المناسب، والإحساس العام بعد التشطيب. باللغة العربية فقط.` }]
      })
    });
    const d = await r.json();
    return d.content?.[0]?.text || fallback(style);
  } catch { return fallback(style); }
}

const FALLBACKS = {
  modern:  'ستايل مودرن عصري يعتمد على الألوان المحايدة مع خطوط نظيفة وبسيطة. الدهانات الجيسو الناعم والسيراميك الكبير يعطيان إحساس الاتساع. أثاث بسيط الخطوط مع إضاءة LED مخفية يكمل الجماليات.',
  classic: 'كلاسيكي راقٍ بألوان الكريم والبيج مع لمسات ذهبية. رخام وقوالب جدارية تضيف الفخامة. الأثاث المنجد بخشب منحوت يكمل الأجواء الملكية.',
  minimal: 'مينيمال نقي يعتمد على الأبيض والرمادي الفاتح. مواد عالية الجودة بأقل التفاصيل. الفراغ جزء من التصميم — بساطة مقصودة.',
  nordic:  'نورديك هادئ بألوان فاتحة وخشب طبيعي. إضاءة دافئة ونباتات داخلية. الراحة والبساطة يلتقيان في تصميم عملي وجميل.',
  luxury:  'لاكشري فاخر بأسود عميق وذهبي حار. رخام داكن وإضاءة مخفية. كل تفصيلة تعكس الذوق الرفيع والتميز.',
  earthy:  'تراثي دافئ بألوان الأرض والخشب الداكن. نحاسيات وفخار يدوي وسجاد بزخارف أصيلة.',
  navy:    'نيفي جريء بأزرق داكن عميق ولمسات فضية وبيضاء. إحساس راقٍ وحاضر يناسب من يبحث عن التميز.',
  boho:    'بوهيمي حيوي بخردلي وطوبي وزيتي. نسيج ونباتات وإكسسوارات يدوية متنوعة.',
};
function fallback(s) { return FALLBACKS[s.id] || FALLBACKS.modern; }

/* ══════════════════════════
   DOWNLOAD
══════════════════════════ */
function dlResult() {
  const cv = document.getElementById('afterCanvas');
  const a  = document.createElement('a');
  a.download = `FinishAI-${selStyle?.ar || 'result'}.png`;
  a.href = cv.toDataURL('image/png');
  a.click();
}

/* ══════════════════════════
   CONTACT MODAL
══════════════════════════ */
function openContactModal(service) {
  currentService = service || '';
  document.getElementById('contactModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeContactModal() {
  document.getElementById('contactModal').classList.remove('open');
  document.body.style.overflow = '';
}

function closeModalOutside(e) {
  if (e.target === document.getElementById('contactModal')) closeContactModal();
}

function sendToWhatsApp() {
  const name  = document.getElementById('mfName').value.trim();
  const phone = document.getElementById('mfPhone').value.trim();
  const type  = document.getElementById('mfType').value;
  const msg   = document.getElementById('mfMsg').value.trim();

  if (!name || !phone) {
    document.getElementById('mfName').style.borderColor = name  ? '' : '#FF5555';
    document.getElementById('mfPhone').style.borderColor = phone ? '' : '#FF5555';
    return;
  }

  const lines = [
    `مرحباً FinishAI 👋`,
    `الاسم: ${name}`,
    phone ? `الموبايل: ${phone}` : '',
    type  ? `نوع المكان: ${type}` : '',
    currentService ? `الخدمة: ${currentService}` : '',
    msg   ? `\n${msg}` : '',
    `\n✨ أرسل من موقع FinishAI`,
  ].filter(Boolean).join('\n');

  const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines)}`;
  window.open(url, '_blank');
  closeContactModal();
}

/* keyboard close */
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeContactModal(); });

/* ══════════════════════════
   NAV SCROLL STYLE
══════════════════════════ */
window.addEventListener('scroll', () => {
  const nav = document.querySelector('nav');
  if (window.scrollY > 60) {
    nav.style.background = 'rgba(5,14,43,0.98)';
    nav.style.boxShadow  = '0 2px 24px rgba(0,0,0,0.3)';
  } else {
    nav.style.background = 'rgba(5,14,43,0.88)';
    nav.style.boxShadow  = 'none';
  }
}, { passive: true });
