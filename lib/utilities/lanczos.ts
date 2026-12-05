function axis(length: number, factor: number) {
  const indices = new Int32Array(length * factor * 6)
  const weights = new Float64Array(indices.length)
  for (let x = 0; x < length * factor; x++) {
    const center = (x + 0.5) / factor - 0.5
    let total = 0
    for (let k = 0; k < 6; k++) {
      const i = Math.floor(center) - 2 + k, at = x * 6 + k
      const t = Math.PI * (center - i)
      indices[at] = Math.min(length - 1, Math.max(0, i))
      weights[at] = Math.abs(t) < 1e-10 ? 1 : 3 * Math.sin(t) * Math.sin(t / 3) / (t * t)
      total += weights[at]
    }
    for (let k = 0; k < 6; k++) weights[x * 6 + k] /= total
  }
  return {indices, weights}
}

export function enlarge(source: Uint8ClampedArray, w: number, h: number, factor: number) {
  const width = w * factor, height = h * factor
  if (![2,3,4].includes(factor) || !Number.isInteger(w) || !Number.isInteger(h) || w < 1 || h < 1 || width * height > 16_000_000 || Math.max(width,height) > 16384 || source.length !== w*h*4)
    throw Error('Choose a smaller image or scale. Output is limited to 16 MP and 16,384 pixels per side.')
  const X = axis(w,factor), Y = axis(h,factor)
  const out = new Uint8ClampedArray(width * height * 4)
  // Cache the six horizontal rows needed by the vertical pass. Filter color
  // premultiplied by alpha so transparent edges do not acquire a dark fringe.
  const cache = Array.from({length:6}, () => ({index:-1, data:new Float32Array(width*4)}))
  for (let y=0;y<height;y++) {
    const rows = Array.from({length:6}, (_,k) => {
      const sy = Y.indices[y*6+k], slot = cache[sy%6]
      if (slot.index !== sy) {
        slot.index = sy
        slot.data.fill(0)
        for (let x=0;x<width;x++) for(let j=0;j<6;j++) {
          const s = (sy*w+X.indices[x*6+j])*4, a = source[s+3]*X.weights[x*6+j]
          slot.data[x*4+3] += a
          for(let c=0;c<3;c++) slot.data[x*4+c] += source[s+c]*a
        }
      }
      return slot.data
    })
    for(let x=0;x<width;x++) {
      const at=(y*width+x)*4
      let r=0,g=0,b=0,a=0
      for(let k=0;k<6;k++) {
        const row=rows[k], t=Y.weights[y*6+k], i=x*4
        r+=row[i]*t; g+=row[i+1]*t; b+=row[i+2]*t; a+=row[i+3]*t
      }
      out[at+3]=a
      if(out[at+3]) {out[at]=r/a;out[at+1]=g/a;out[at+2]=b/a}
    }
  }
  return out
}
