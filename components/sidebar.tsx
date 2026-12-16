import Link from 'next/link'
import { PostNav } from '@/components/post-nav'
import { getPosts } from '@/lib/notion'
import { site } from '@/lib/site'

const profiles = [
  { href: site.github, label: 'GitHub' },
  { href: site.linkedin, label: 'LinkedIn' },
  { href: site.x, label: 'X' },
]

const linkClass = 'transition-colors hover:text-ink'

export async function Sidebar() {
  const posts = await getPosts()

  return (
    <aside
      data-mask=""
      className="flex max-w-[260px] flex-[1_1_220px] flex-col gap-8 bg-bg shadow-[0_0_0_16px_var(--color-bg)]"
    >
      <p className="text-sm leading-relaxed text-ink-2">{site.description}</p>
      <nav aria-label="Posts">
        <PostNav
          posts={posts.map(({ id, slug, title, type, rating }) => ({ id, slug, title, type, rating }))}
        />
      </nav>
      <nav aria-label="Contact">
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-muted">
          <li>
            <Link className={linkClass} href="/contact">
              Message
            </Link>
          </li>
          {profiles.map((profile) => (
            <li key={profile.label}>
              <a className={linkClass} rel="noopener noreferrer" target="_blank" href={profile.href}>
                {profile.label}
              </a>
            </li>
          ))}
          <li>
            <a className={linkClass} href="/rss">
              RSS
            </a>
          </li>
        </ul>
      </nav>
    </aside>
  )
}
