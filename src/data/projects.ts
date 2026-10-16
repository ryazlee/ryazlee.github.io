export type ProjectLink = {
  label: string
  href: string
}

/** Local config only — live name/description/links come from GitHub. */
export type ProjectConfig = {
  id: string
  /** `owner/repo` for the GitHub API */
  repo: string
  /** Optional display name (defaults to repo name) */
  name?: string
  /** Extra links (App Store, etc.) shown alongside Website / GitHub */
  extraLinks?: ProjectLink[]
  /** Optional icon URL. Defaults to the site favicon for the primary URL. */
  icon?: string
}

export type Project = {
  id: string
  name: string
  description: string
  href: string
  icon?: string
  links: ProjectLink[]
}

/**
 * Project list for the site. Edit this file to add/reorder/update projects.
 * Order here is display order. Descriptions and default links are fetched from GitHub.
 */
export const projectConfigs: ProjectConfig[] = [
  {
    id: 'slumber',
    repo: 'ryazlee/slumber-web',
    name: 'slumber',
    extraLinks: [
      { label: 'App Store', href: 'https://apps.apple.com/app/id6772449516' },
    ],
  },
  {
    id: 'yearify',
    repo: 'ryazlee/yearify',
  },
  {
    id: 'payment-splitter',
    repo: 'ryazlee/payment-splitter',
  },
  {
    id: 'fantasy-hub',
    repo: 'ryazlee/fantasy-hub',
  },
  {
    id: 'poker-session-manager',
    repo: 'ryazlee/poker-session-manager',
  },
  {
    id: 'pickr',
    repo: 'ryazlee/pickr',
    name: 'pickr',
  },
  {
    id: 'transit-hub',
    repo: 'ryazlee/transit-hub',
    name: 'transit hub',
  },
  {
    id: 'plannr',
    repo: 'ryazlee/plannr',
  },
  {
    id: 'mobile-scoreboard',
    repo: 'ryazlee/mobile-scoreboard',
  },
  {
    id: 'whos-with-who',
    repo: 'ryazlee/whos-with-who',
  },
  {
    id: 'callout',
    repo: 'ryazlee/callout',
  },
  {
    id: 'lombard-party',
    repo: 'ryazlee/lombard-party',
  },
  {
    id: 'pokeballers',
    repo: 'ryazlee/pokeballers',
  },
  {
    id: 'ryan-finances',
    repo: 'ryazlee/ryan-finances',
  },
  {
    id: 'ride-mates',
    repo: 'ryazlee/ride-mates',
  },
  {
    id: 'contacts-heatmap',
    repo: 'ryazlee/contacts-heatmap',
  },
]

/**
 * Candidate icon URLs for a project.
 * Uses the project site path (so github.io/subpage gets that app's favicon,
 * not the root ryazlee.github.io icon).
 */
export const projectIconCandidates = (
  project: Pick<Project, 'href' | 'icon'>,
  size = 64,
): string[] => {
  if (project.icon) return [project.icon]

  const candidates: string[] = []
  try {
    const url = new URL(project.href)
    const isGitHubRepoPage =
      url.hostname === 'github.com' || url.hostname === 'www.github.com'

    if (!isGitHubRepoPage) {
      const base = `${url.origin}${url.pathname.replace(/\/$/, '')}`
      candidates.push(
        `${base}/favicon.ico`,
        `${base}/favicon.png`,
        `${base}/favicon.svg`,
        `${base}/apple-touch-icon.png`,
      )
      if (url.pathname.replace(/\/$/, '')) {
        candidates.push(
          `${url.origin}/favicon.ico`,
          `${url.origin}/favicon.png`,
          `${url.origin}/favicon.svg`,
        )
      }
    }

    candidates.push(
      `https://www.google.com/s2/favicons?domain=${url.hostname}&sz=${size}`,
    )
  } catch {
    candidates.push(
      `https://www.google.com/s2/favicons?domain=github.com&sz=${size}`,
    )
  }

  return Array.from(new Set(candidates))
}

type GitHubRepo = {
  name: string
  description: string | null
  html_url: string
  homepage: string | null
}

export class GitHubRateLimitError extends Error {
  constructor() {
    super('GitHub API rate limited')
    this.name = 'GitHubRateLimitError'
  }
}

const isRateLimitResponse = (response: Response): boolean =>
  response.status === 403 || response.status === 429

export const fetchGitHubRepo = (repo: string): Promise<GitHubRepo> =>
  fetch(`https://api.github.com/repos/${repo}`, {
    headers: { Accept: 'application/vnd.github+json' },
  }).then((r) => {
    if (isRateLimitResponse(r)) throw new GitHubRateLimitError()
    if (!r.ok) throw new Error(`GitHub API error for ${repo}`)
    return r.json()
  })

/** Merge local config with a GitHub repo payload into a display Project. */
export const mergeProject = (
  config: ProjectConfig,
  repo: GitHubRepo,
): Project => {
  const site = repo.homepage?.trim() || null
  const github = repo.html_url
  const href = site || github

  const links: ProjectLink[] = []
  if (site) links.push({ label: 'Website', href: site })
  if (config.extraLinks) links.push(...config.extraLinks)
  links.push({ label: 'GitHub', href: github })

  return {
    id: config.id,
    name: config.name ?? repo.name,
    description: repo.description?.trim() || 'No description yet.',
    href,
    icon: config.icon,
    links,
  }
}
