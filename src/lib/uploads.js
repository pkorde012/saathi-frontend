import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
export const MAX_BYTES = 10 * 1024 * 1024
export const MAX_PAGES = 5
const invalid = (code) =>
  Object.assign(new Error(code), {
    error_code: code,
    message_key: `errors.${code}`,
  })
export function validateSelection(files, existing = []) {
  if (
    [...files].some(
      (file) =>
        !['image/jpeg', 'image/png', 'application/pdf'].includes(file.type),
    )
  )
    throw invalid('file_type_unsupported')
  if (
    [...files].reduce(
      (sum, f) => sum + f.size,
      existing.reduce((sum, p) => sum + p.file.size, 0),
    ) > MAX_BYTES
  )
    throw invalid('file_too_large')
  if (files.length + existing.length > MAX_PAGES)
    throw invalid('too_many_pages')
}
const imageFrom = (url) =>
  new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(invalid('unreadable_input'))
    image.src = url
  })
const canvasFile = (canvas, name) =>
  new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(new File([blob], name, { type: 'image/png' }))
          : reject(invalid('unreadable_input')),
      'image/png',
    ),
  )
export async function prepareFiles(selected, existing = []) {
  const files = [...selected]
  validateSelection(files, existing)
  const pages = []
  try {
    for (const file of files) {
      const bytes = new Uint8Array(await file.arrayBuffer())
      const validSignature =
        file.type === 'application/pdf'
          ? String.fromCharCode(...bytes.slice(0, 5)) === '%PDF-'
          : file.type === 'image/png'
            ? bytes[0] === 137 &&
              bytes[1] === 80 &&
              bytes[2] === 78 &&
              bytes[3] === 71
            : bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
      if (!validSignature) throw invalid('unreadable_input')
      if (file.type === 'application/pdf') {
        const pdfjs = await import('pdfjs-dist/build/pdf.mjs')
        pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker
        let pdf
        try {
          pdf = await pdfjs.getDocument({ data: bytes, isEvalSupported: false })
            .promise
        } catch (e) {
          throw invalid(
            e.name === 'PasswordException'
              ? 'file_encrypted'
              : 'unreadable_input',
          )
        }
        try {
          if (pdf.numPages + pages.length + existing.length > MAX_PAGES)
            throw invalid('too_many_pages')
          for (let n = 1; n <= pdf.numPages; n++) {
            const page = await pdf.getPage(n)
            const unscaled = page.getViewport({ scale: 1 }),
              viewport = page.getViewport({
                scale: Math.min(2, 1600 / unscaled.width),
              })
            const canvas = document.createElement('canvas')
            canvas.width = viewport.width
            canvas.height = viewport.height
            await page.render({
              canvasContext: canvas.getContext('2d'),
              viewport,
            }).promise
            const rendered = await canvasFile(
              canvas,
              `${file.name.replace(/\.pdf$/i, '')}-page-${n}.png`,
            )
            pages.push({
              id: crypto.randomUUID(),
              file: rendered,
              original: rendered,
              url: URL.createObjectURL(rendered),
              rotation: 0,
              cropped: false,
              isSample: false,
            })
          }
        } finally {
          await pdf.destroy()
        }
      } else {
        const url = URL.createObjectURL(file)
        try {
          const image = await imageFrom(url)
          if (image.width * image.height > 40000000)
            throw invalid('unreadable_input')
        } catch (e) {
          URL.revokeObjectURL(url)
          throw e
        }
        pages.push({
          id: crypto.randomUUID(),
          file,
          original: file,
          url,
          rotation: 0,
          cropped: false,
          isSample: false,
        })
      }
    }
    validateSelection(
      pages.map((p) => p.file),
      existing,
    )
    return pages
  } catch (error) {
    pages.forEach((p) => URL.revokeObjectURL(p.url))
    throw error
  }
}
export async function samplePage(imageUrl) {
  const image = await imageFrom(imageUrl),
    canvas = document.createElement('canvas')
  canvas.width = image.width
  canvas.height = image.height
  canvas.getContext('2d').drawImage(image, 0, 0)
  const file = await canvasFile(canvas, 'saathi-sample-bill.png')
  return {
    id: crypto.randomUUID(),
    file,
    original: file,
    url: URL.createObjectURL(file),
    rotation: 0,
    cropped: false,
    isSample: true,
  }
}
export async function transformPage(page, rotation, cropped) {
  const originalUrl = URL.createObjectURL(page.original)
  try {
    const image = await imageFrom(originalUrl),
      trim = cropped ? 0.05 : 0
    const width = image.width * (1 - trim * 2),
      height = image.height * (1 - trim * 2)
    const canvas = document.createElement('canvas'),
      sideways = rotation % 180 !== 0
    canvas.width = sideways ? height : width
    canvas.height = sideways ? width : height
    const context = canvas.getContext('2d')
    context.translate(canvas.width / 2, canvas.height / 2)
    context.rotate((rotation * Math.PI) / 180)
    context.drawImage(
      image,
      image.width * trim,
      image.height * trim,
      width,
      height,
      -width / 2,
      -height / 2,
      width,
      height,
    )
    const file = await canvasFile(canvas, page.file.name)
    return { ...page, rotation, cropped, file, url: URL.createObjectURL(file) }
  } finally {
    URL.revokeObjectURL(originalUrl)
  }
}
