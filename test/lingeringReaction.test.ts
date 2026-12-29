import { test } from 'node:test'
import assert from 'node:assert/strict'
import type { CombatEvent } from '../src/combat.ts'
import { ContactMotion } from '../src/contactMotion.ts'
import { planDemise } from '../src/demise.ts'
import { reactionClip, recordings } from '../src/meshImpacts.ts'
import { deliveryOf, selectMeshyAction } from '../src/meshyAction.ts'
import { bladeContact, fallStyle, impactBeat, reaction } from '../src/reaction.ts'

const meteor: CombatEvent = {
  weapon: 'shotgun', type: 'kill', source: 'meteor', powerId: 'meteor', element: 'fire',
  power: 20, x: 0, y: 0, z: 1, dx: 0, dy: 0, zone: 'core', responseVariant: 0,
}
const bullet: CombatEvent = {
  ...meteor, weapon: 'rifle', source: 'rifle', powerId: undefined, element: 'poison', round: 'poison',
  zone: 'arm', section: 'hand', perforated: true, grouping: 3, woundId: 31,
}
const flesh = { height: 2, inside: 'blood' } as const

test('a fatal tick preserves credit without repeating the original impulse or wound', () => {
  const contact = new ContactMotion()
  for (const original of [meteor, bullet]) {
    const event = Object.freeze({ ...original, lingering: true })
    const fire = event.element === 'fire'
    assert.equal(fallStyle(event, true, 0), fire ? 'burn' : 'wither')
    assert.equal(impactBeat([event]), undefined)
    assert.equal(bladeContact({ ...event, weapon: 'katana', source: 'katana' }), false)
    const { force, velocity, lift, turn } = reaction(event)
    assert.deepEqual([force, velocity, lift, turn], [0, 0, 0, 0])
    for (const inside of ['bone', 'blood'] as const) for (let seed = 0; seed < 20; seed++) {
      const plan = planDemise(event, { ...flesh, inside }, seed, 1)
      assert.equal(plan.char, fire ? 1 : 0)
      assert.equal(plan.venom, fire ? 0 : 1)
      assert.ok(plan.clip && plan.hold > 0)
      assert.ok(!plan.cuts.length && !plan.compact && !plan.burst && !plan.crush && !plan.slice)
      assert.equal(plan.forward, 0)
      assert.equal(plan.up, 0)
    }
    contact.read(bullet, 1, 0, 1)
    assert.equal(contact.load, 'bullet')
    assert.ok(contact.transfer > 0 && contact.through)
    contact.read(event, 0, 0, 1)
    assert.equal(contact.load, 'other')
    assert.equal(contact.zone, 'core')
    assert.equal(contact.transfer, 0)
    assert.ok(!contact.through && !contact.cluster && !contact.channel)
  }
})

test('delayed fire and poison select elemental tags and five whole-body falls in each bank', () => {
  for (const original of [meteor, bullet]) {
    const event = { ...original, lingering: true }
    assert.equal(deliveryOf(event), undefined)
    const tags = ['power:meteor', 'explosion', 'weapon:rifle', 'ammo:poison', 'element:' + event.element]
    const takes = tags.map(clip => ({ body: 'bones', action: 'death' as const, clip, tags: [clip] }))
    const motion = { body: 'bones', action: 'death' as const, event }
    assert.equal(selectMeshyAction(takes, motion)?.clip, 'element:' + event.element)
    assert.equal(selectMeshyAction(takes, { ...motion, event: original })?.clip,
      original === meteor ? 'power:meteor' : 'ammo:poison')
    for (const bank of ['field', 'temple'] as const) {
      const row = Array.from({ length: 5 }, (_, responseVariant) =>
        reactionClip(bank, 'death', { ...event, responseVariant }, deliveryOf(original)))
      assert.equal(new Set(row).size, 5)
      assert.ok(row.every(id => recordings[bank].death.some(t => t === id)))
      assert.ok(row.every(id => !['blast', 'headfall', 'throat', 'trip', 'electric'].includes(id)))
    }
  }
})

test('a direct meteor retains its crush, blast and impact beat alongside a fatal tick', () => {
  assert.ok(planDemise(meteor, flesh, 2, 1).compact)
  assert.equal(fallStyle(meteor, true, 0), 'crush')
  assert.equal(reactionClip('field', 'death', meteor), 'blast')
  assert.equal(impactBeat([{ ...bullet, lingering: true }, meteor]), meteor)
})
