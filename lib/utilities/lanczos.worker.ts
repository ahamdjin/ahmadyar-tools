import { enlarge } from './lanczos'

self.onmessage = ({data}) => {
  try {
    const pixels = enlarge(data.pixels,data.width,data.height,data.factor)
    self.postMessage({pixels}, {transfer:[pixels.buffer]})
  } catch (error) {
    self.postMessage({error:error instanceof Error ? error.message : 'Image could not be enlarged.'})
  }
}
