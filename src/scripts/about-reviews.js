const REVIEWS = [
  ['Лазанья напоминала настоящую итальянскую, с насыщенным вкусом и идеальной текстурой', 'Юля К', '19 мая'],
  ['Нам спокойно нашли столик', 'Даша Дем', '11 августа'],
  ['Очень приятный интерьер', 'Ольга Раутенко', '29 июля'],
  ['Ресторан поразил и интерьером и вкусной разнообразной едой', 'Дмитрий Жогов', '19 мая'],
  ['Все заказанные блюда очень понравились', 'Павел Татур', '15 июня'],
]
const REVIEWS_URL = 'https://yandex.by/maps/org/fasol/1326321013/reviews/'
const DELAY = 6000

const SHORT = /(^|[\s («"„])([А-Яа-яЁёA-Za-z]{1,3})[ ]+/g
export const nbsp = (t) => t.replace(SHORT, '$1$2 ').replace(SHORT, '$1$2 ')
function typoNode(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  for (let n; (n = w.nextNode());) { const v = nbsp(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v }
}

function build(host) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  host.classList.add('fs-rv')
  host.setAttribute('aria-roledescription', 'карусель')
  host.setAttribute('aria-label', 'Отзывы гостей')
  host.innerHTML = '<div class="fs-rv-body" aria-live="off"><blockquote class="fs-rv-q"></blockquote><div class="fs-rv-cap"></div></div>'
    + '<div class="fs-rv-foot"><div class="fs-rv-dots">' + REVIEWS.map((_, i) => `<button type="button" aria-label="Отзыв ${i + 1} из ${REVIEWS.length}" data-i="${i}"><i></i></button>`).join('') + '</div>'
    + `<a class="fs-rv-link" href="${REVIEWS_URL}" target="_blank" rel="noopener">Все отзывы на Яндекс Картах</a></div>`
  const body = host.querySelector('.fs-rv-body'), q = host.querySelector('.fs-rv-q'), cap = host.querySelector('.fs-rv-cap')
  const dots = [...host.querySelectorAll('.fs-rv-dots button')]
  let k = 0, timer = 0, hover = false, focus = false, fadeT = 0

  const fill = (i) => {
    const [t, a, d] = REVIEWS[i]
    q.textContent = '«' + nbsp(t) + '»'
    cap.innerHTML = `<span><b>${a}</b> · ${d} · Яндекс Карты</span>`
    dots.forEach((b, j) => b.setAttribute('aria-current', j === i ? 'true' : 'false'))
  }

  const fit = () => {
    body.style.minHeight = ''
    let max = 0
    for (let i = 0; i < REVIEWS.length; i++) { fill(i); max = Math.max(max, body.offsetHeight) }
    fill(k); body.style.minHeight = max + 'px'
  }
  const show = (i, animate) => {
    i = (i + REVIEWS.length) % REVIEWS.length
    if (i === k && !animate) return
    clearTimeout(fadeT)
    if (!animate || reduce.matches) { k = i; fill(k); return }
    body.classList.add('is-out')
    fadeT = setTimeout(() => { k = i; fill(k); body.classList.remove('is-out') }, 450)
  }
  const paused = () => hover || focus || reduce.matches || document.hidden
  const schedule = () => { clearTimeout(timer); if (!paused()) timer = setTimeout(() => { show(k + 1, true); schedule() }, DELAY) }

  host.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-i]'); if (!b) return
    show(+b.dataset.i, true); body.setAttribute('aria-live', 'polite'); schedule()
  })
  host.addEventListener('mouseenter', () => { hover = true; clearTimeout(timer) })
  host.addEventListener('mouseleave', () => { hover = false; schedule() })

  host.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) { focus = true; clearTimeout(timer) } })
  host.addEventListener('focusout', (e) => { if (!host.contains(e.relatedTarget)) { focus = false; schedule() } })
  document.addEventListener('visibilitychange', schedule)
  reduce.addEventListener?.('change', schedule)
  let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(fit, 150) })

  const start = +(new URLSearchParams(location.search).get('rv') || 0) || 0
  k = start % REVIEWS.length
  fit()
  document.fonts?.ready.then(fit)
  schedule()
  host.fsReviews = { show, get index() { return k } }
}

function init() {
  const about = document.getElementById('about')
  if (!about) return
  about.querySelectorAll(':scope .fs-about-text, :scope .fs-usp').forEach(typoNode)
  const host = about.querySelector('[data-about-reviews]')
  if (host && !host.fsReviews) build(host)
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init()
