const SIZE = 25

function hashValue(value: string): number {
  let hash = 2166136261

  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }

  return hash >>> 0
}

function isFinderCell(row: number, col: number): boolean | null {
  const corners = [
    { row: 0, col: 0 },
    { row: 0, col: SIZE - 7 },
    { row: SIZE - 7, col: 0 },
  ]

  for (const corner of corners) {
    const localRow = row - corner.row
    const localCol = col - corner.col

    if (localRow >= 0 && localRow < 7 && localCol >= 0 && localCol < 7) {
      const onBorder =
        localRow === 0 ||
        localRow === 6 ||
        localCol === 0 ||
        localCol === 6
      const inCenter =
        localRow >= 2 &&
        localRow <= 4 &&
        localCol >= 2 &&
        localCol <= 4

      return onBorder || inCenter
    }
  }

  const inFinderSeparator =
    (row < 8 && col < 8) ||
    (row < 8 && col >= SIZE - 8) ||
    (row >= SIZE - 8 && col < 8)

  if (inFinderSeparator) {
    return false
  }

  return null
}

export function buildQrMatrix(value: string): boolean[][] {
  const seed = hashValue(value)
  const matrix: boolean[][] = Array.from({ length: SIZE }, () =>
    Array<boolean>(SIZE).fill(false)
  )

  for (let row = 0; row < SIZE; row += 1) {
    for (let col = 0; col < SIZE; col += 1) {
      const fixed = isFinderCell(row, col)

      if (fixed !== null) {
        matrix[row][col] = fixed
        continue
      }

      if (row === 6 || col === 6) {
        matrix[row][col] = (row + col) % 2 === 0
        continue
      }

      const localRow = row - 18
      const localCol = col - 18

      if (localRow >= 0 && localRow < 5 && localCol >= 0 && localCol < 5) {
        matrix[row][col] =
          localRow === 0 ||
          localRow === 4 ||
          localCol === 0 ||
          localCol === 4 ||
          (localRow === 2 && localCol === 2)
        continue
      }

      const index = row * SIZE + col
      const bit = (seed >>> (index % 32)) & 1
      const mixed = bit ^ (((seed >>> 11) + index) % 3 === 0 ? 1 : 0)
      matrix[row][col] = mixed === 1
    }
  }

  return matrix
}
