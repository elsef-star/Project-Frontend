const MAX_DIMENSION = 256
const MAX_BYTES = 300 * 1024
const QUALITY_STEPS = [0.82, 0.7, 0.6, 0.5]

function decodedBytes(dataUrl: string): number {
  const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1)
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0
  return Math.floor((base64.length * 3) / 4) - padding
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const image = new Image()

    image.onload = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(image)
    }
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('We could not read that image. Please try another file.'))
    }
    image.src = objectUrl
  })
}

export async function compressAvatar(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file.')
  }

  const image = await loadImage(file)
  const canvas = document.createElement('canvas')
  canvas.width = MAX_DIMENSION
  canvas.height = MAX_DIMENSION

  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('Image editing is not supported in this browser.')
  }

  const side = Math.min(image.naturalWidth, image.naturalHeight)
  if (side < 1) {
    throw new Error('We could not read that image. Please try another file.')
  }

  const sourceX = (image.naturalWidth - side) / 2
  const sourceY = (image.naturalHeight - side) / 2
  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = 'high'
  context.drawImage(
    image,
    sourceX,
    sourceY,
    side,
    side,
    0,
    0,
    MAX_DIMENSION,
    MAX_DIMENSION
  )

  for (const quality of QUALITY_STEPS) {
    const dataUrl = canvas.toDataURL('image/webp', quality)
    if (!dataUrl.startsWith('data:image/webp')) {
      break
    }
    if (decodedBytes(dataUrl) <= MAX_BYTES) {
      return dataUrl
    }
  }

  for (const quality of QUALITY_STEPS) {
    const dataUrl = canvas.toDataURL('image/jpeg', quality)
    if (decodedBytes(dataUrl) <= MAX_BYTES) {
      return dataUrl
    }
  }

  throw new Error('That photo is too large even after compression. Please try a smaller image.')
}
