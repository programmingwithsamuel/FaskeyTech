import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Mail,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react'
import type { EditableRecord, PortfolioData } from '../types'

const navigation = [
  ['About', 'about'],
  ['Skills', 'skills'],
  ['Projects', 'projects'],
  ['Experience', 'experience'],
  ['Education', 'education'],
  ['Certificates', 'certificates'],
  ['Gallery', 'gallery'],
  ['Services', 'services'],
  ['Blog', 'blog'],
  ['Contact', 'contact'],
]

function text(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function strings(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string')
  if (typeof value === 'string' && value.trim()) return value.split(',').map((item) => item.trim())
  return []
}

function externalLink(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined
  try {
    const url = new URL(value)
    return ['https:', 'http:', 'mailto:'].includes(url.protocol) ? url.href : undefined
  } catch {
    return undefined
  }
}

function socialIcon(platform: string): string | undefined {
  if (/github/i.test(platform)) return '/icons.svg#github-icon'
  if (/^(x|twitter)$/i.test(platform)) return '/icons.svg#x-icon'
  if (/bluesky/i.test(platform)) return '/icons.svg#bluesky-icon'
  if (/discord/i.test(platform)) return '/icons.svg#discord-icon'
  return undefined
}

function SocialIcon({ platform }: { platform: string }) {
  const icon = socialIcon(platform)
  return icon
    ? <svg className="brand-icon" aria-hidden="true" focusable="false"><use href={icon} /></svg>
    : <ArrowUpRight size={14} aria-hidden="true" />
}

function displayTitle(entry: EditableRecord, ...fields: string[]): string {
  for (const field of fields) {
    const value = entry[field]
    if (typeof value === 'string' && value.trim()) return value
  }
  return 'Untitled'
}

function SectionHeading({ eyebrow, title, copy }: { eyebrow: string; title: string; copy?: string }) {
  return (
    <div className="section-heading">
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {copy && <p>{copy}</p>}
    </div>
  )
}

function EmptyState({ children }: { children: string }) {
  return <div className="empty-state">{children}</div>
}

export function PortfolioPage({
  content,
  loading,
  error,
  onThemeToggle,
}: {
  content: PortfolioData
  loading: boolean
  error: string | null
  onThemeToggle: () => void
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const profile = content.profile
  const socialLinks = content.socialLinks
  const projects = content.projects
  const title = text(profile.name, 'Obiora Samuel')

  return (
    <>
      <header className="site-header">
        <a className="wordmark" href="/#top" aria-label="FaskeyTech home">
          <span className="wordmark-mark">F</span>
          <span>{text(profile.brand, 'FaskeyTech')}</span>
        </a>
        <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
          {navigation.map(([label, id]) => (
            <a key={id} href={`/#${id}`} onClick={() => setMenuOpen(false)}>
              {label}
            </a>
          ))}
          <button className="icon-button theme-toggle" onClick={onThemeToggle} aria-label="Toggle theme">
            {content.appearance.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </nav>
        <button
          className="icon-button menu-toggle"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      <main id="top">
        {error && <div className="notice notice-error">{error} Showing the starter portfolio until the connection is fixed.</div>}
        {loading && <div className="loading-bar" aria-label="Loading portfolio" />}
        <section className="hero-section page-width">
          <motion.div
            className="hero-copy"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
          >
            <span className="eyebrow"><span className="status-dot" /> {text(profile.location, 'Nigeria')}</span>
            <h1>
              {title.split(' ')[0]}
              <br />
              <span>{title.split(' ').slice(1).join(' ') || 'Samuel'}.</span>
            </h1>
            <h2 className="hero-role">{text(profile.headline, 'Aspiring AI & Machine Learning Engineer')}</h2>
            <p className="hero-intro">
              {text(profile.intro, 'Curious about technology, learning by building, and working toward a future in AI and machine learning.')}
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#projects">Explore my work <ArrowDown size={16} /></a>
              <a className="button button-quiet" href="#contact">Get in touch <ArrowUpRight size={16} /></a>
            </div>
            <div className="hero-socials">
              {socialLinks.map((item, index) => {
                const url = externalLink(item.url)
                return url ? (
                  <a key={`${item.id ?? item.platform}-${index}`} href={url} target="_blank" rel="noreferrer">
                    <SocialIcon platform={text(item.platform)} /> {text(item.platform, 'Social')}
                  </a>
                ) : null
              })}
            </div>
          </motion.div>
          <motion.div
            className="hero-art"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.12 }}
          >
            <div className="hero-orbit orbit-one" />
            <div className="hero-orbit orbit-two" />
            {text(profile.photo) ? (
              <img src={text(profile.photo)} alt={`${title} profile`} className="profile-image" />
            ) : (
              <div className="profile-placeholder" aria-label="Profile photo not added">
                <span>OS</span>
                <small>Profile image</small>
              </div>
            )}
            <div className="hero-art-caption"><span className="status-dot" /> Learning. Building. Growing.</div>
          </motion.div>
          <div className="hero-index">01 <span /> PORTFOLIO / 2026</div>
        </section>

        <section id="about" className="content-section page-width">
          <SectionHeading eyebrow="A little about me" title={text(content.about.title, 'Curious by nature. Building as I learn.')} />
          <div className="about-grid">
            <p className="about-lead">{text(content.about.body)}</p>
            <div className="about-aside">
              <p>{text(content.about.goal)}</p>
              <span className="micro-label">{text(profile.education, 'Computer Science student')}</span>
            </div>
          </div>
        </section>

        <section id="skills" className="content-section page-width">
          <SectionHeading eyebrow="What I'm learning" title="Skills & interests" copy="A growing toolkit, built one project at a time." />
          {content.skills.length ? (
            <div className="skill-grid">
              {content.skills.map((skill, index) => (
                <article className="skill-card" key={String(skill.id ?? index)}>
                  <span className="card-index">{String(index + 1).padStart(2, '0')}</span>
                  <h3>{displayTitle(skill, 'name', 'title', 'skill')}</h3>
                  <p>{text(skill.category, 'Technical skill')}</p>
                  {strings(skill.technologies ?? skill.items).length > 0 && (
                    <div className="tag-list">{strings(skill.technologies ?? skill.items).map((tag) => <span key={tag}>{tag}</span>)}</div>
                  )}
                </article>
              ))}
            </div>
          ) : <EmptyState>Skills will appear here as they are added.</EmptyState>}
        </section>

        <section id="projects" className="content-section page-width">
          <SectionHeading eyebrow="Selected work" title="Projects" copy="Experiments, learning projects, and things made with curiosity." />
          {projects.length ? (
            <div className="project-grid">
              {projects.map((project, index) => {
                const id = text(project.id, `project-${index}`)
                return (
                  <Link className="project-card" to={`/projects/${encodeURIComponent(id)}`} key={id}>
                    <div className="project-visual">
                      {text(project.image) ? <img src={text(project.image)} alt="" loading="lazy" /> : <div className="project-placeholder"><span>{String(index + 1).padStart(2, '0')}</span><b>{displayTitle(project, 'title', 'name')}</b></div>}
                      <span className="project-arrow"><ArrowUpRight size={19} /></span>
                    </div>
                    <div className="project-card-info">
                      <span className="micro-label">{project.featured === true ? 'Featured · ' : ''}{text(project.category, 'Project')} {project.status ? `· ${String(project.status)}` : ''}</span>
                      <h3>{displayTitle(project, 'title', 'name')}</h3>
                      <p>{text(project.description)}</p>
                      <div className="tag-list">{strings(project.technologies).map((tag) => <span key={tag}>{tag}</span>)}</div>
                    </div>
                  </Link>
                )
              })}
            </div>
          ) : <EmptyState>Projects will appear here when published.</EmptyState>}
        </section>

        <section id="experience" className="content-section page-width">
          <SectionHeading eyebrow="The journey" title="Experience" />
          {content.experience.length ? (
            <div className="timeline">
              {content.experience.map((item, index) => (
                <article className="timeline-item" key={String(item.id ?? index)}>
                  <span className="timeline-date">{text(item.startDate)}{item.endDate ? ` — ${String(item.endDate)}` : ''}</span>
                  <div><h3>{displayTitle(item, 'role', 'title')}</h3><span className="micro-label">{text(item.organisation, 'Organisation')}</span><p>{text(item.description)}</p></div>
                </article>
              ))}
            </div>
          ) : <EmptyState>No experience has been added yet.</EmptyState>}
        </section>

        <section id="education" className="content-section page-width">
          <SectionHeading eyebrow="Learning" title="Education" />
          <div className="education-grid">
            {content.education.map((item, index) => (
              <article className="education-card" key={String(item.id ?? index)}>
                <span className="micro-label">{text(item.startYear)}{item.endYear ? ` — ${String(item.endYear)}` : ''}</span>
                <h3>{displayTitle(item, 'institution', 'school')}</h3>
                <p>{text(item.course)}{item.qualification ? ` · ${String(item.qualification)}` : ''}</p>
                {text(item.description) && <p className="muted-copy">{text(item.description)}</p>}
              </article>
            ))}
          </div>
        </section>

        <section id="certificates" className="content-section page-width">
          <SectionHeading eyebrow="Milestones" title="Certificates" />
          {content.certificates.length ? (
            <div className="simple-grid">
              {content.certificates.map((item, index) => (
                <article className="simple-card" key={String(item.id ?? index)}>
                  {text(item.image) && <img className="certificate-preview" src={text(item.image)} alt={text(item.name, 'Certificate')} loading="lazy" />}
                  <span className="micro-label">{text(item.date)}</span>
                  <h3>{displayTitle(item, 'name', 'title')}</h3>
                  <p>{text(item.issuer)}</p>
                  {externalLink(item.document) && <a className="text-link" href={externalLink(item.document)} target="_blank" rel="noreferrer">View certificate <ArrowUpRight size={14} /></a>}
                  {externalLink(item.verificationUrl) && <a className="text-link" href={externalLink(item.verificationUrl)} target="_blank" rel="noreferrer">Verify certificate <ArrowUpRight size={14} /></a>}
                </article>
              ))}
            </div>
          ) : <EmptyState>No certificates have been added.</EmptyState>}
        </section>

        <section id="gallery" className="content-section page-width">
          <SectionHeading eyebrow="Moments & media" title="Gallery" />
          {content.gallery.length ? (
            <div className="gallery-grid">
              {content.gallery.map((item, index) => (
                <figure className="gallery-item" key={String(item.id ?? index)}>
                  {text(item.video) ? <video src={text(item.video)} controls preload="metadata" /> : <img src={text(item.image)} alt={text(item.caption, 'Portfolio gallery image')} loading="lazy" />}
                  <figcaption>{text(item.caption)}</figcaption>
                </figure>
              ))}
            </div>
          ) : <EmptyState>Photos and media will be added here.</EmptyState>}
        </section>

        <section id="services" className="content-section page-width">
          <SectionHeading eyebrow="Ways I can help" title="Services" copy="Areas I am open to exploring and contributing to." />
          {content.services.length ? (
            <div className="simple-grid">
              {content.services.map((item, index) => <article className="simple-card" key={String(item.id ?? index)}><span className="card-index">{String(index + 1).padStart(2, '0')}</span><h3>{displayTitle(item, 'title', 'name')}</h3><p>{text(item.description)}</p></article>)}
            </div>
          ) : <EmptyState>Services and collaboration interests will be listed here.</EmptyState>}
        </section>

        <section id="testimonials" className="content-section page-width">
          <SectionHeading eyebrow="Kind words" title="Testimonials" />
          {content.testimonials.length ? (
            <div className="simple-grid">{content.testimonials.filter((item) => item.visible !== false).map((item, index) => <blockquote className="simple-card quote-card" key={String(item.id ?? index)}><p>“{text(item.testimonial)}”</p><footer><strong>{text(item.name)}</strong><span>{text(item.role)}</span></footer></blockquote>)}</div>
          ) : <EmptyState>Testimonials will appear here when there are real ones to share.</EmptyState>}
        </section>

        <section id="blog" className="content-section page-width">
          <SectionHeading eyebrow="Notes from the journey" title="Writing" />
          {content.blog.length ? (
            <div className="simple-grid">{content.blog.filter((item) => item.published !== false).map((item, index) => <Link className="simple-card blog-card" to={`/blog/${encodeURIComponent(text(item.id, String(index)))}`} key={String(item.id ?? index)}><span className="micro-label">{text(item.category)}{item.date ? ` · ${String(item.date)}` : ''}</span><h3>{displayTitle(item, 'title', 'name')}</h3><p>{text(item.excerpt)}</p><span className="text-link">Read article <ArrowRight size={14} /></span></Link>)}</div>
          ) : <EmptyState>Articles will show up here when published.</EmptyState>}
        </section>

        <section id="contact" className="contact-section page-width">
          <div>
            <span className="eyebrow">Have something in mind?</span>
            <h2>Let's connect<span>.</span></h2>
            <p>Open to learning, thoughtful conversations, and building useful things.</p>
          </div>
          <div className="contact-links">
            {text(profile.email).trim() && <a className="button button-primary" href={`mailto:${text(profile.email)}`}>Email me <Mail size={16} /></a>}
            {socialLinks.map((item, index) => {
              const url = externalLink(item.url)
              if (!url) return null
              const platform = text(item.platform, 'Social link')
              return <a className="button button-quiet" href={url} target="_blank" rel="noreferrer" key={`${platform}-${index}`}><SocialIcon platform={platform} /> {platform}</a>
            })}
          </div>
        </section>
      </main>

      <footer className="site-footer page-width">
        <a className="wordmark" href="/#top"><span className="wordmark-mark">F</span><span>{text(profile.brand, 'FaskeyTech')}</span></a>
        <p>Learning out loud. Building with purpose.</p>
        <span>© {new Date().getFullYear()} {text(profile.brand, 'FaskeyTech')}</span>
        <a className="admin-link" href="/admin/login">Admin</a>
      </footer>
    </>
  )
}

export function ProjectPage({ content }: { content: PortfolioData }) {
  const { pathname } = window.location
  const slug = decodeURIComponent(pathname.split('/').filter(Boolean).pop() ?? '')
  const project = content.projects.find((item) => item.id === slug)
  if (!project) return <DetailShell title="Project not found" backLabel="Back to portfolio" backHref="/" />

  return (
    <DetailShell title={displayTitle(project, 'title', 'name')} backLabel="Back to projects" backHref="/#projects">
      <span className="eyebrow">{text(project.category, 'Project')}{project.status ? ` · ${String(project.status)}` : ''}</span>
      {text(project.image) && <img className="detail-image" src={text(project.image)} alt="" />}
      {strings(project.images).map((image, index) => <img className="detail-image" src={image} alt={`${displayTitle(project, 'title', 'name')} image ${index + 1}`} loading="lazy" key={image} />)}
      {text(project.video) && <video className="detail-video" src={text(project.video)} controls preload="metadata" />}
      <p className="detail-lead">{text(project.description)}</p>
      {text(project.details) && <p className="detail-body">{text(project.details)}</p>}
      <div className="tag-list">{strings(project.technologies).map((tag) => <span key={tag}>{tag}</span>)}</div>
      <div className="hero-actions">
        {externalLink(project.githubUrl) && <a className="button button-quiet" href={externalLink(project.githubUrl)} target="_blank" rel="noreferrer"><SocialIcon platform="GitHub" /> Source code</a>}
        {externalLink(project.demoUrl) && <a className="button button-primary" href={externalLink(project.demoUrl)} target="_blank" rel="noreferrer">Live demo <ArrowUpRight size={16} /></a>}
      </div>
    </DetailShell>
  )
}

export function BlogPage({ content }: { content: PortfolioData }) {
  const slug = decodeURIComponent(window.location.pathname.split('/').filter(Boolean).pop() ?? '')
  const article = content.blog.find((item) => item.id === slug)
  if (!article) return <DetailShell title="Article not found" backLabel="Back to portfolio" backHref="/" />
  return (
    <DetailShell title={displayTitle(article, 'title', 'name')} backLabel="Back to writing" backHref="/#blog">
      <span className="eyebrow">{text(article.category)}{article.date ? ` · ${String(article.date)}` : ''}</span>
      {text(article.coverImage) && <img className="detail-image" src={text(article.coverImage)} alt="" />}
      <p className="detail-lead">{text(article.excerpt)}</p>
      <div className="article-body">{text(article.body).split('\n').filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
    </DetailShell>
  )
}

function DetailShell({ title, backLabel, backHref, children }: { title: string; backLabel: string; backHref: string; children?: ReactNode }) {
  return (
    <main className="detail-page page-width">
      <Link className="text-link" to={backHref}>← {backLabel}</Link>
      <h1>{title}</h1>
      {children}
    </main>
  )
}
