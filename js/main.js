// ביג מאמא - התנהגות האתר
// היידה, ממשיכים
{
  const $ = id => document.getElementById(id);
  const press = (b, on) => b.setAttribute('aria-pressed', on);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // כותרת: מילה אחרי מילה
  let wi = 0;
  document.querySelectorAll('#big .l1, #big .l2').forEach(line => {
    line.innerHTML = line.textContent.split(' ').map(w => `<span class="w" aria-hidden="true" style="--i:${wi++}">${w}</span>`).join(' ');
  });

  // רצועת נושאים
  const themes = ['מדע', 'פיזיולוגיה', 'אבולוציה', 'רגש', 'רוח ואמונה', 'סיפורי לידה', 'חופש בחירה'];
  const strip = themes.map(t => `<span>${t}</span><i>✦</i>`).join('');
  $('mq').innerHTML = strip + strip + strip + strip;

  // מסלול: יולדת / מלווה
  const setPath = p => {
    document.querySelectorAll('[data-path]').forEach(b => press(b, b.dataset.path === p));
    document.querySelectorAll('[data-for]').forEach(el => { el.hidden = el.dataset.for !== p; el.classList.add('in'); });
    $('doulas').classList.toggle('focus', p === 'doula');
  };
  document.querySelectorAll('[data-path]').forEach(b => b.addEventListener('click', () => {
    setPath(b.dataset.path);
    if (b.dataset.path === 'doula') $('bigmama').scrollIntoView();
  }));

  // החופש לדמיין: האפשרויות לקוחות מהספר
  const opts = ['מכונסת בתוך עצמי', 'עם בן או בת הזוג', 'מוקפת בשבט נשים', 'בבריכה', 'בעמידה', 'על שש', 'בתמיכה של כריות', 'עם אפידורל', 'בלידה טבעית', 'באווירה רגועה ושלווה'];
  const picked = new Set();
  $('opts').innerHTML = opts.map((o, i) => `<button type="button" id="o${i}" aria-pressed="false"><span class="plus" aria-hidden="true">+</span>${o}</button>`).join('');
  $('opts').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const t = opts[+b.id.slice(1)];
    picked.has(t) ? picked.delete(t) : picked.add(t);
    press(b, picked.has(t));
    b.querySelector('.plus').textContent = picked.has(t) ? '✓' : '+';
    const list = opts.filter(o => picked.has(o));
    const mine = $('mine');
    mine.classList.toggle('empty', !list.length);
    if (!list.length) return mine.textContent = 'עוד לא בחרת. זה לוקח רגע.';
    const sp = list.map((w, i) => `<span class="w"${w === t ? '' : ' style="animation:none"'}>${i && i === list.length - 1 ? 'ו' : ''}${w}</span>`);
    mine.innerHTML = 'אני רואה את עצמי יולדת ' + (sp.length > 1 ? sp.slice(0, -1).join(', ') + ' ' + sp.at(-1) : sp[0]) + '.';
  });

  // המבוך
  const lens = $('lens');
  const caps = {
    alone: 'כשאת לבד את רואה רק את מה שקרוב אלייך. הפנייה הבאה עלולה להפתיע.',
    bm: 'מי שמכירה את הדרך רואה יותר מהמבוך. ההובלה נשארת אצלך, אבל את לא הולכת בו לבד.'
  };
  let raf;
  const grow = to => {
    cancelAnimationFrame(raf);
    const from = +lens.getAttribute('r');
    if (reduce) return lens.setAttribute('r', to);
    const t0 = performance.now();
    const step = now => {
      const k = Math.min(1, (now - t0) / 700), e = 1 - (1 - k) ** 3;
      lens.setAttribute('r', from + (to - from) * e);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };
  const mode = m => {
    press($('m-alone'), m === 'alone');
    press($('m-bm'), m === 'bm');
    grow(m === 'bm' ? 330 : 62);
    $('halo').setAttribute('opacity', m === 'bm' ? 1 : 0);
    $('route').setAttribute('stroke', m === 'bm' ? '#E9B872' : '#D9C7B8');
    $('mzcap').textContent = caps[m];
  };
  $('m-alone').addEventListener('click', () => mode('alone'));
  $('m-bm').addEventListener('click', () => mode('bm'));

  // פרקי הספר: קרוסלה אופקית
  const toc = [
    ['החלום ושברו', 'הסיפור של גילי, בין שתי לידות'],
    ['גישת התמיכה של הביג מאמא', 'מה לעשות, ומי להיות'],
    ['הלידה בראי האבולוציה', 'איך הגוף התפתח ללדת'],
    ['מגיע לך', 'רצון, ידיעה פנימית ולידה טובה, גם עם אפידורל'],
    ['חופש. מניפסט', 'לדמיין, לבחור, ולממש'],
    ['מה כל כך מיוחד בזמן לידה?', 'צירים, זמן, ומה שלא מספרים'],
    ['הלידה כמבוך', 'צמתים, פניות ומי שמובילה'],
    ['משולש התמיכה בלידה', 'רפואית, פיזית ורגשית'],
    ['התמיכה הרגשית והמנטלית', 'הקשבה רחבה, ביחד בקושי'],
    ['האלכימיה של הפחד', 'להפוך פחד לכוח שמניע']
  ];
  const rail = $('rail');
  rail.innerHTML = toc.map(([a, b], i) => `<article class="chap-card"><span class="n">${String(i + 1).padStart(2, '0')}</span><b>${a}</b><span>${b}</span></article>`).join('');
  const slide = dir => { const c = rail.querySelector('.chap-card'); rail.scrollBy({ left: dir * (c.offsetWidth + 16), behavior: reduce ? 'auto' : 'smooth' }); };
  $('next').addEventListener('click', () => slide(-1));
  $('prev').addEventListener('click', () => slide(1));
  rail.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') slide(-1); if (e.key === 'ArrowRight') slide(1); });

  // פרק לדוגמה
  const tabs = [['t1', 'x1'], ['t2', 'x2']];
  tabs.forEach(([t, x]) => $(t).addEventListener('click', () => {
    tabs.forEach(([t2, x2]) => { $(t2).setAttribute('aria-selected', t2 === t); $(x2).hidden = x2 !== x; $(x2).classList.add('in'); });
  }));
  $('rm1').addEventListener('click', () => {
    $('more1').hidden = false; $('rm1').hidden = true;
    $('rm1').setAttribute('aria-expanded', true); $('rmbuy').hidden = false;
  });

  // חלונות הסבר: מה יופיע כאן באתר האמיתי
  const info = {
    buy: ['הזמנת הספר', 'כאן תיפתח ההזמנה', 'באתר המלא, הכפתור הזה יוביל לרכישה של הספר.', ['בחירת כמות עותקים', 'תשלום מאובטח (סליקה)', 'פרטי משלוח עד הבית', 'אישור הזמנה במייל']],
    group: ['הזמנה קבוצתית', 'כאן יהיה טופס לצוותים ולקורסים', 'לדולות, למיילדות ולמי שמלמדת קורסים, שרוצות כמה עותקים.', ['כמה עותקים צריך', 'שם הארגון או הקורס', 'דרך לחזור אלייך']],
    contact: ['צור קשר', 'כאן ייפתח מייל לגילי', 'לחיצה תפתח הודעת מייל לכתובת הייעודית של גילי, לשאלות על הספר, הזמנות קבוצתיות, הרצאות או ליווי.', ['כתובת מייל ייעודית לגילי', 'מענה ממנה ישירות']],
  };
  const dlg = $('dlg');
  const openInfo = key => {
    const [k, t, d, list] = info[key];
    $('dk').textContent = k; $('dt').textContent = t; $('dd').textContent = d;
    $('dl').innerHTML = list.map(x => `<li>${x}</li>`).join('');
    $('dl').hidden = !list.length;
    dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', '');
  };
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-info], a.btn-buy[href="#buy"]');
    if (!el) return;
    e.preventDefault();
    openInfo(el.dataset.info || 'buy');
  });
  $('oclose').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  // כניסה בגלילה
  const rvObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rvObs.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv').forEach(el => rvObs.observe(el));

  // כרטיסים שנוטים לפי האצבע
  if (!reduce) document.querySelectorAll('.tilt').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transform = `rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`;
    });
    c.addEventListener('pointerleave', () => c.style.transform = '');
  });

  // גלילה: פס התקדמות, ניווט, פרלקסה, מבוך, ספר מסתובב
  const sticky = $('sticky'), prog = $('prog'), toTop = $('totop');
  const heroCta = document.querySelector('.hero .cta-row');
  const buy = $('buy'), mazeSec = $('maze'), route = $('route');
  const pars = [...document.querySelectorAll('[data-par]')];
  const order = ['story', 'peek', 'faq', 'doulas', 'buy', 'contact', 'freedom', 'maze', 'gili'];
  const secs = order.map($);
  const chipLinks = [...document.querySelectorAll('#chips a')];
  const book2 = $('book2');
  let ticking = false, lastOn = -1;
  const onScroll = () => {
    ticking = false;
    const y = scrollY, vh = innerHeight, max = document.documentElement.scrollHeight - vh;
    prog.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    toTop.classList.toggle('show', y > vh * .9);
    const bt = buy.getBoundingClientRect();
    sticky.classList.toggle('show', heroCta.getBoundingClientRect().bottom < 0 && !(bt.top < vh && bt.bottom > 0) );
    // הניווט מסמן את החלק שנמצא כרגע במסך
    let on = -1, best = Infinity;
    secs.forEach((s, i) => { const t = s.getBoundingClientRect().top; if (t < vh * .45 && vh * .45 - t < best) { best = vh * .45 - t; on = i; } });
    if (on !== lastOn) {
      chipLinks.forEach((a, i) => a.classList.toggle('on', i === on));
      if (on >= 0) chipLinks[on].scrollIntoView({ block: 'nearest', inline: 'center' });
      lastOn = on;
    }
    if (reduce) { route.style.strokeDashoffset = 0; return; }
    pars.forEach(el => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      el.style.transform = `translate3d(0,${(r.top - vh / 2) * -el.dataset.par}px,0)`;
    });
    const mr = mazeSec.getBoundingClientRect();
    route.style.strokeDashoffset = 1 - Math.min(1, Math.max(0, (vh - mr.top) / (vh * .9)));
    if (bt.top < vh && bt.bottom > 0) book2.style.transform = `rotateY(${-30 + (1 - bt.top / vh) * 26}deg) rotateX(4deg)`;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);

  toTop.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  // הספר בראש העמוד מגיב לאצבע / לעכבר
  const book = $('book');
  if (!reduce) addEventListener('pointermove', e => {
    book.style.transform = `rotateY(${-20 + (e.clientX / innerWidth - .5) * 16}deg) rotateX(${4 - (e.clientY / innerHeight - .5) * 10}deg)`;
  }, { passive: true });

  onScroll();
}
