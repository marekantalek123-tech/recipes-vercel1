export type Video = {
  /** Shown on the link, e.g. "Open on TikTok". */
  site: string
  /** Set only when the link points at one specific video that can play in the page. */
  embedUrl?: string
  thumbnailUrl?: string
  portrait: boolean
}

const youtubeId = /^[\w-]{11}$/

/** Expects a URL that already passed `isHttpUrl`; returns null for anything else. */
export function parseVideo(link: string): Video | null {
  let url: URL
  try {
    url = new URL(link)
  } catch {
    return null
  }

  const host = url.hostname.replace(/^(?:www|m)\./, '')
  const path = url.pathname.split('/').filter(Boolean)

  if (host === 'youtu.be' || host === 'youtube.com') {
    const inPath = ['shorts', 'embed', 'live'].includes(path[0] ?? '')
    const id =
      host === 'youtu.be'
        ? path[0]
        : inPath
          ? path[1]
          : url.searchParams.get('v')
    if (!id || !youtubeId.test(id)) return { site: 'YouTube', portrait: false }
    return {
      site: 'YouTube',
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`,
      thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      portrait: path[0] === 'shorts',
    }
  }

  if (host === 'tiktok.com' || host.endsWith('.tiktok.com')) {
    const id = url.pathname.match(/\/video\/(\d+)/)?.[1]
    return {
      site: 'TikTok',
      embedUrl: id && `https://www.tiktok.com/player/v1/${id}?autoplay=1`,
      portrait: true,
    }
  }

  if (host === 'instagram.com') return { site: 'Instagram', portrait: true }
  return { site: host, portrait: false }
}
