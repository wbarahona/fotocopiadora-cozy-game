// The supplier's delivery man: comes in carrying the order, leaves the boxes by the door,
// says the supplies are here, and leaves.
import { createCharacter } from './character.js'
import { drawSprite } from '../engine/sprite.js'
import { TILE } from '../world/room.js'
import { CARRY_BOX } from '../art/items.js'

// His look: the supplier's polo and cap.
export const deliveryLook = (supplier) => ({
  body: 'hombre',
  skin: 'morena',
  hair: 'rapado',
  hairColor: 'negro',
  top: 'polo',
  topColor: supplier.color,
  bottom: 'jeans',
  bottomColor: 'jeansOscuro',
  shoes: 'tenis',
  shoesColor: 'negro',
  extras: ['gorra'],
})

// A character that holds something in front of him (a box, a toolbox).
export function withCarriedBox(character, sprite = CARRY_BOX) {
  character.carrying = true
  const draw = character.draw
  character.draw = (ctx, cam) => {
    draw(ctx, cam)
    if (!character.carrying) return
    const { px, py } = character.pixel()
    drawSprite(ctx, sprite, cam.x + px + 3, cam.y + py + TILE - 12)
  }
  return character
}

// The técnico: dark polo and cap.
export const tecnicoLook = () => ({
  body: 'hombre',
  skin: 'triguena',
  hair: 'rapado',
  hairColor: 'negro',
  top: 'polo',
  topColor: 'negro',
  bottom: 'jeans',
  bottomColor: 'jeansOscuro',
  shoes: 'tenis',
  shoesColor: 'negro',
  extras: ['gorra'],
})

// start: door tile; drop: { box, stand } (see SHOP.deliveryDrops).
// onDrop(boxTile) puts the boxes down; later(t, fn) schedules; onGone() when he's out.
// suppliers: everyone in the order (he names them all); supplier: whose uniform he wears.
export function createDeliveryMan({ supplier, suppliers = [supplier], world, start, drop, onDrop, onGone, later, say }) {
  const man = withCarriedBox(createCharacter({ look: deliveryLook(supplier), ...start, facing: 'up', world }))
  man.canUseDoor = true
  man.goTo([drop.stand], () => {
    man.carrying = false
    onDrop(drop.box)
    const names = suppliers.map((s) => s.name)
    const from = names.length > 1 ? `${names.slice(0, -1).join(', ')} y ${names.at(-1)}` : names[0]
    say(man, `¡Buenas! Aquí le traigo su pedido de ${from}.`)
    later(2.6, () => man.goTo([start], onGone))
  })
  return man
}
