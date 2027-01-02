// Passage kills are cumulative. The time alternative starts anew in each sector.
export const SEAL_KILLS = [180, 450] as const
export const SEAL_SECONDS = 230

// An unprepared party can only go home. This signal never opens the stairs.
export const RETURN_RELAY_KILLS = 50
