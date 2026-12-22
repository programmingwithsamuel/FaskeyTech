import type { PortfolioData } from '../types'

export const defaultPortfolio: PortfolioData = {
  profile: {
    brand: 'FaskeyTech',
    name: 'Obiora Samuel',
    headline: 'Aspiring AI & Machine Learning Engineer',
    location: 'Nigeria',
    education: 'Computer Science student at Nnamdi Azikiwe University',
    email: '',
    photo: '',
    intro:
      'I am a Computer Science student who enjoys learning, experimenting, and building useful technology. I am especially interested in artificial intelligence and machine learning.',
  },
  about: {
    title: 'Curious by nature. Building as I learn.',
    body:
      'I am studying Computer Science at Nnamdi Azikiwe University (UNIZIK), Nigeria. I am developing my skills through hands-on projects and exploring how AI and machine learning can solve practical problems.',
    goal:
      'My goal is to keep learning, grow as an engineer, and contribute to useful technology.',
  },
  skills: [],
  projects: [
    {
      id: 'studybridge-ai',
      title: 'StudyBridge AI',
      description: 'Project details will be added here.',
      category: 'AI / ML learning project',
      status: 'Add project status',
      technologies: [],
      image: '',
      images: [],
      video: '',
      githubUrl: '',
      demoUrl: '',
      date: '',
      featured: false,
      details: '',
    },
  ],
  experience: [],
  education: [
    {
      id: 'unizik-computer-science',
      institution: 'Nnamdi Azikiwe University (UNIZIK)',
      course: 'Computer Science',
      qualification: '',
      startYear: '2026',
      endYear: 'Present',
      description: '',
    },
  ],
  certificates: [],
  gallery: [],
  services: [],
  testimonials: [],
  blog: [],
  socialLinks: [],
  appearance: {
    theme: 'dark',
    accentColor: '#76e4c2',
    reducedMotion: false,
  },
}

export const collectionLabels: Record<string, string> = {
  skills: 'Skills',
  projects: 'Projects',
  experience: 'Experience',
  education: 'Education',
  certificates: 'Certificates',
  gallery: 'Gallery',
  services: 'Services',
  testimonials: 'Testimonials',
  blog: 'Blog',
  socialLinks: 'Social links',
}
