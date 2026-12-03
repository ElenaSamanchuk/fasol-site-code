const root = document.querySelector('#fasol-site')
const assets = new URL(root.dataset.assets || './', location.href)

const photoTrigger = document.createElement('button')
photoTrigger.type = 'button'
photoTrigger.hidden = true
photoTrigger.dataset.photo = ''
root.append(photoTrigger)

const fullPhotoUrl = src => new URL(src, assets).href.replace(/(\/img\/client-\d+\/)m\//, '$1')

function bindSlideshow(selector, caption, frames) {
  const stage = root.querySelector(selector)
  if (!stage) return

  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'fs-block-photo-button'
  button.setAttribute('aria-label', `Открыть фотографии: ${caption}`)
  button.setAttribute('aria-haspopup', 'dialog')
  button.setAttribute('aria-controls', 'fs-photo-dialog')
  stage.after(button)

  button.addEventListener('click', () => {
    const front = stage.querySelector('img:not(.fs-slide-next)')
    const next = stage.querySelector('.fs-slide-next')

    const current = next && Number(getComputedStyle(next).opacity) >= 0.5 ? next : front
    const visible = fullPhotoUrl(current.currentSrc || current.src)
    const urls = frames.map(frame => fullPhotoUrl(typeof frame === 'string' ? frame : frame.src))
    if (!urls.includes(visible)) urls.unshift(visible)

    const album = document.createElement('div')
    album.className = 'fs-about-gallery'
    const start = urls.indexOf(visible)
    urls.forEach((url, index) => {
      const card = index === start ? photoTrigger : document.createElement('button')
      card.dataset.photo = url
      card.dataset.caption = caption
      album.append(card)
    })
    button.focus({ preventScroll: true })
    photoTrigger.click()
    photoTrigger.remove()
  })
}

document.addEventListener('DOMContentLoaded', async () => {
  photoTrigger.remove()
  const { barFrames, kidsFrames } = await import('./site-media.js')

  const menuFrames = ['main', 'lunch', 'breakfast'].map(name => `./img/client-20261130/menu-${name}.webp`)
  bindSlideshow('#menu .fs-menu-plate', 'Меню', menuFrames)
  bindSlideshow('#bar .c-split__image', 'Бар', barFrames)
  bindSlideshow('#kids .c-split__image', 'Для маленьких гостей', kidsFrames)
}, { once: true })
