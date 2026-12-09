// Read-only projection of the existing arrival demo. No rewards are created here.
export function puzzleSummary(completed, stationIds) {
  const known = new Set(stationIds)
  const collected = new Set(completed.filter(id => known.has(id)))
  const total = known.size
  const count = collected.size
  return {
    collected,
    count,
    total,
    remaining: total - count,
    complete: total > 0 && count === total,
  }
}

// Filtering changes only the view; it never claims a station or creates a piece.
export function filterPuzzleStations(stations, collected, filter) {
  if (filter === 'collected') return stations.filter(station => collected.has(station.id))
  if (filter === 'missing') return stations.filter(station => !collected.has(station.id))
  return stations
}

// Arrival wins over bonus sources; a draw piece is labelled separately from quiz pieces.
export function pieceSourceLabel(id, completed = [], bonusPieces = [], drawPieces = []) {
  if (completed.includes(id)) return '到站收集'
  if ((bonusPieces || []).includes(id)) return '答題補收・未到訪'
  if ((drawPieces || []).includes(id)) return '抽卡補收・未到訪'
  return '答題補收・未到訪'
}
