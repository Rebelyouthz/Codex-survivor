import { lootIcon } from './rewards.ts'

/** The gilded card every message, unlock and report shares: painting, crest, frame and copy. */
export interface RegalCard {
  /** Picks the light behind the crest and the kicker's colour. */
  tone?: 'gold' | 'ember' | 'teal'
  art?: 'archive' | 'zero' | 'salisbury'
  /** Shown inside the medal. Without it the medal carries the game's own compass. */
  icon?: string
  /** A small sign hung under the medal that says what kind of message this is. */
  badge?: string
  kicker: string
  title: string
  text: string
  /** Short facts or steps, each with an icon. */
  points?: [icon: string, text: string][]
  /** Ready-made buttons. */
  actions?: string
  /** One quiet line under the buttons. */
  note?: string
}

export const escapeText = (text: string) => text.replace(/[&<>"]/g, (c) => '&#' + c.charCodeAt(0) + ';')

export const compassLogo = '<img alt="" src="./meridian.png" width="96" height="96">'

/** The medal with its wings and light. `inside` is trusted markup. */
export function crestMarkup(inside: string, badge = '', extra = '', overlay = '') {
  return `<div class="crest ${extra}" aria-hidden="true"><i class="crest-rays"></i><i class="crest-wings"></i><div class="medal"><div class="medal-heart">${inside}</div></div>${
    badge ? `<span class="crest-badge">${lootIcon(badge)}</span>` : ''
  }${overlay}</div>`
}

export function regalMarkup(card: RegalCard, headingId: string) {
  return `<section class="regal-card" data-tone="${card.tone ?? 'gold'}">
    <i class="regal-art ${card.art ?? 'zero'}" aria-hidden="true"></i>
    ${crestMarkup(card.icon ? lootIcon(card.icon) : compassLogo, card.badge)}
    <span class="kicker">${escapeText(card.kicker)}</span>
    <h2 id="${headingId}">${escapeText(card.title)}</h2>
    <i class="regal-rule" aria-hidden="true"></i>
    <p class="regal-lead">${escapeText(card.text)}</p>
    ${
      card.points?.length
        ? `<ul class="regal-points">${card.points
            .map(([icon, text]) => `<li>${lootIcon(icon)}<span>${escapeText(text)}</span></li>`)
            .join('')}</ul>`
        : ''
    }
    <div class="regal-actions">${card.actions ?? ''}</div>
    ${card.note ? `<small class="regal-note">${escapeText(card.note)}</small>` : ''}
    <span class="wordmark" aria-hidden="true">Zero Point <b>Recalled</b></span>
  </section>`
}
