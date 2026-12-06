// The shop's hidden karma ("fama en el barrio"), −100 to +100. Never shown: the player feels it in
// how many customers come (data/traffic.js gap) and how they talk (data/story/karmaLines.js).
// Kept here so customers and dialogue can read it; world/story.js saves it.
let karma = 0

export const getKarma = () => karma
export const setKarma = (value) => (karma = Math.max(-100, Math.min(100, Math.round(value))))
export const addKarma = (delta) => setKarma(karma + delta)
// 'mala' | 'normal' | 'buena'
export const karmaTier = (value = karma) => (value <= -30 ? 'mala' : value >= 30 ? 'buena' : 'normal')
// Customers come up to 10% more often with good karma, 10% less with bad (a multiplier on the gap).
export const karmaGap = (value = karma) => 1 - (0.1 * value) / 100
