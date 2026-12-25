import type { Camera, Scene, WebGLRenderer } from 'three'
type TimerExtension = { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number }
export type GpuSample = { samples: number; mean: number; peak: number }

/** Opt-in WebGL2 elapsed time. One reusable query, never a wait for a result.
 * Time on the GPU overlaps CPU work and must not be added to frame duration. */
export class GpuClock {
  private ext?: TimerExtension | null
  private query?: WebGLQuery
  private pending = false
  private discard = false
  private due = 0
  private poll = 0
  private total = 0
  private samples = 0
  private peak = 0

  draw(renderer: WebGLRenderer, scene: Scene, camera: Camera, now: number) {
    const gl = renderer.getContext() as WebGL2RenderingContext
    if (!this.begin(gl, now)) return renderer.render(scene, camera)
    try {
      renderer.render(scene, camera)
    } finally {
      this.end(gl)
    }
  }

  begin(gl: WebGL2RenderingContext, now: number) {
    if (this.ext === null || now < (this.pending ? this.poll : this.due)) return false
    if (this.ext === undefined) this.ext = gl.getExtension('EXT_disjoint_timer_query_webgl2')
    const ext = this.ext
    if (!ext) return false
    if (this.pending && this.query) {
      this.poll = now + 50
      if (!gl.getQueryParameter(this.query, gl.QUERY_RESULT_AVAILABLE)) return false
      this.pending = false
      const invalid = gl.getParameter(ext.GPU_DISJOINT_EXT)
      if (!this.discard && !invalid) {
        const ms = gl.getQueryParameter(this.query, gl.QUERY_RESULT) / 1e6
        if (Number.isFinite(ms) && ms > 0) {
          this.total += ms
          this.samples++
          this.peak = Math.max(this.peak, ms)
        }
      }
      if (now < this.due) return false
    }
    // A non-harmonic interval avoids always measuring the same shadow cadence.
    this.due = now + 473
    this.query ??= gl.createQuery() ?? undefined
    if (!this.query || gl.isContextLost()) return false
    gl.getParameter(ext.GPU_DISJOINT_EXT)
    gl.beginQuery(ext.TIME_ELAPSED_EXT, this.query)
    this.poll = now + 50
    this.discard = false
    return true
  }

  end(gl: WebGL2RenderingContext) {
    gl.endQuery(this.ext!.TIME_ELAPSED_EXT)
    this.pending = true
  }

  /** Don't move a delayed result into the following sector or stretch. */
  finish(): GpuSample | undefined {
    this.discard = true
    if (!this.samples) return
    const sample = {
      samples: this.samples,
      mean: Math.round((this.total / this.samples) * 100) / 100,
      peak: Math.round(this.peak * 100) / 100,
    }
    this.samples = this.peak = this.total = 0
    return sample
  }

  reset(gl?: WebGL2RenderingContext) {
    if (this.query && gl) gl.deleteQuery(this.query)
    this.query = this.ext = undefined
    this.pending = false
    this.due = this.poll = 0
    this.finish()
  }
}
