import Link from 'next/link'
import { PostNav } from '@/components/post-nav'
import { getPosts } from '@/lib/notion'
import { site } from '@/lib/site'

const profiles = [
  { href: site.github, label: 'GitHub' },
  { href: site.linkedin, label: 'LinkedIn' },
  { href: site.x, label: 'X' },
]

export async function Sidebar() {
  const posts = await getPosts()

  return (
    <aside className="flex flex-col gap-8 pt-10 md:sticky md:top-0 md:h-dvh md:gap-10 md:py-14">
      <div>
        <Link href="/" className="font-semibold tracking-tight transition-colors hover:text-accent">
          {site.name}
        </Link>
        <p className="mt-2 text-sm leading-relaxed text-neutral-400">{site.description}</p>
      </div>
      <nav aria-label="Posts" className="max-h-52 min-h-0 overflow-y-auto md:max-h-none md:flex-1">
        <PostNav
          posts={posts.map(({ id, slug, title, type, rating }) => ({ id, slug, title, type, rating }))}
        />
      </nav>
      <section aria-labelledby="contact" className="text-sm">
        <h2 id="contact" className="mb-2 font-medium text-neutral-300">
          Contact
        </h2>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-neutral-500">
          <li>
            <Link className="transition-colors hover:text-accent" href="/contact">
              Message
            </Link>
          </li>
          {profiles.map((profile) => (
            <li key={profile.label}>
              <a
                className="transition-colors hover:text-accent"
                rel="noopener noreferrer"
                target="_blank"
                href={profile.href}
              >
                {profile.label}
              </a>
            </li>
          ))}
          <li>
            <a className="transition-colors hover:text-accent" href="/rss">
              RSS
            </a>
          </li>
        </ul>
      </section>
    </aside>
  )
}
