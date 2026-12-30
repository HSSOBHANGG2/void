// ───── تنظیمات (این بخش را ویرایش کنید) ─────
// گزینه الف: آدرس فرم Formspree (مثلاً https://formspree.io/f/xxxxxxxx) — پیام‌ها به ایمیل شما می‌رسد.
const FORM_ENDPOINT = 'https://formspree.io/f/xwlbyjoa';
// گزینه ب: اگر آدرس بالا خالی باشد، تلگرام با پیام آماده باز می‌شود. آیدی بدون @
const TELEGRAM_ID = 'YOUR_ID';
// ─────────────────────────────────────────────
(() => {
  const nav = document.getElementById('navbar');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  document.querySelectorAll('#mainNav a').forEach(a => a.addEventListener('click', () =>
    bootstrap.Collapse.getInstance(document.getElementById('mainNav'))?.hide()));
  document.querySelectorAll('[data-subject]').forEach(a => a.addEventListener('click', () => {
    document.getElementById('subjectSelect').value = a.dataset.subject;
  }));

  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { threshold: 0.1 });
    reveals.forEach(el => io.observe(el));
  } else reveals.forEach(el => el.classList.add('in'));

  const toast = bootstrap.Toast.getOrCreateInstance(document.getElementById('toast'), { delay: 6000 });
  const say = (msg, ok) => {
    const t = document.getElementById('toast');
    t.classList.toggle('ok', ok); t.classList.toggle('err', !ok);
    document.getElementById('toastBody').textContent = msg; toast.show();
  };

  function collect(form) {
    const title = form.querySelector('[name=form]').value === 'cs2' ? 'درخواست آنالیز CS2' : 'پیام جدید از سایت';
    const fields = [];
    form.querySelectorAll('.mb-3, .mb-4').forEach(g => {
      const el = g.querySelector('[name]'); const lb = g.querySelector('.form-label');
      if (!el || !lb || el.name === 'form') return;
      const val = el.tagName === 'SELECT' ? el.options[el.selectedIndex].text : el.value.trim();
      if (val) fields.push([lb.textContent.trim(), val]);
    });
    return { title, fields };
  }

  document.querySelectorAll('.ajax-form').forEach(form => form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!form.checkValidity()) { form.classList.add('was-validated'); return say('لطفاً فیلدهای الزامی را درست پر کنید.', false); }
    const { title, fields } = collect(form);
    const btn = form.querySelector('[type=submit]'); btn.disabled = true;
    try {
      if (FORM_ENDPOINT) {
        const body = { _subject: title }; fields.forEach(([k, v]) => body[k] = v);
        const r = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
        if (!r.ok) throw new Error();
        say('پیام شما ارسال شد؛ به‌زودی با شما تماس می‌گیریم.', true);
        form.reset(); form.classList.remove('was-validated');
      } else if (TELEGRAM_ID && TELEGRAM_ID !== 'YOUR_ID') {
        const text = [title, ...fields.map(([k, v]) => k + ': ' + v)].join('\n');
        navigator.clipboard?.writeText(text).catch(() => {});
        window.open('https://t.me/' + TELEGRAM_ID + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
        say('در تلگرام دکمه ارسال را بزنید. اگر متنی نبود، Paste کنید.', true);
      } else say('هنوز مقصد فرم تنظیم نشده است (فایل assets/js/main.js).', false);
    } catch { say('ارسال نشد؛ دوباره تلاش کنید.', false); }
    btn.disabled = false;
  }));
   
  document.body.removeAttribute('data-bs-spy');
  const links = [...document.querySelectorAll('#mainNav .nav-link')];
  const targets = links.map(a => document.querySelector(a.getAttribute('href')));
  const setActive = () => {
    let cur = 0;
    targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top <= 140) cur = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = links.length - 1;
    links.forEach((a, i) => a.classList.toggle('active', i === cur));
  };
  addEventListener('scroll', setActive, { passive: true });
  addEventListener('resize', setActive);
  setActive();

})();
