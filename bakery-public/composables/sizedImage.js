// Imgur serves a smaller copy of a photo when a size letter is added to its id:
// "l" = up to 640 px, "h" = up to 1024 px. Product photos are camera originals
// (up to 6000 px), which made phones stutter decoding them while scrolling.
// Any other address is returned unchanged.
const IMGUR = /^(https?:\/\/i\.imgur\.com\/)([A-Za-z0-9]{7})\.(jpe?g|png|webp)(\?.*)?$/i

export const sizedImage = (url, size = 'l') => {
  if (typeof url !== 'string') return url
  const m = url.trim().match(IMGUR)
  return m ? `${m[1]}${m[2]}${size}.${m[3]}` : url
}
