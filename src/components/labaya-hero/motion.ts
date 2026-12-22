function arcPose(
  time: number,
  incoming: boolean,
  sign: number,
  compact: boolean,
  radius: number,
  miroir: 1 | -1,
) {
  const phase = time + 0.092 * Math.sin(Math.PI * time)
  const progress = 0.5 - 0.5 * Math.cos(Math.PI * phase)
  const d = incoming ? 1 - progress : progress
  const angle = Math.PI * d
  const across = (incoming ? 1 : -1) * sign * Math.sin(angle)
  const away = 1 - Math.cos(angle)
  const x = compact ? radius * across : radius * away
  const y = compact ? 0.158 * away : radius * across
  const depth = Math.max(0, 0.3 - radius) * 3.6
  const scale = 1 - 1.14 * d + 0.42 * d * d - depth * d * (1 - d)
  const turn = (incoming ? -1 : 1) * sign * (compact ? -19 : 21) * d
  const f = Math.max(0, Math.min(1, (d - 0.49) / 0.43))
  return { x: x * miroir, y, scale, turn: turn * miroir, opacity: 1 - f * f * (3 - 2 * f) }
}
/** `miroir` : -1 en lecture de droite à gauche, pour que la photo parte de l'autre côté. */
export function arcFrames(
  incoming: boolean,
  sign: number,
  compact: boolean,
  radius: number,
  miroir: 1 | -1 = 1,
) {
  return Array.from({ length: 97 }, (_, i) => {
    const pose = arcPose(i / 96, incoming, sign, compact, radius, miroir)
    return {
      transform:
        'translate3d(' +
        (pose.x * 100).toFixed(5) +
        '%,' +
        (pose.y * 100).toFixed(5) +
        '%,0) rotate(' +
        pose.turn.toFixed(4) +
        'deg) scale(' +
        pose.scale.toFixed(6) +
        ')',
      opacity: pose.opacity,
    }
  })
}
