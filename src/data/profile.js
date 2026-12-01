// Your personal details.

// To use your photo, add it to src/assets, then uncomment this line and set
// `photo` below to `photo`:
// import photo from '../assets/photo.jpg'

export const profile = {
  name: 'Marc Aron Rescupin',
  initials: 'MAR',
  headline: ["Hey, I'm Marc Aron Rescupin.", 'I build practical software.'],
  title: 'Software Developer | AI & Full-Stack Development',
  intro:
    'I like building useful software and AI-powered applications that make everyday work easier.',
  status: 'Currently building and learning',
  photo: null,

  about:
    "I'm an Information Technology student working toward a career as a software developer. I enjoy working across the stack, from the interface to the database, and learning where AI can be genuinely useful. Building projects is how I learn best.",
  interests: [
    'Full-stack web development',
    'AI and AI integration',
    'Web and mobile applications',
    'AI agents and automation',
    'Modern development technologies',
  ],

  contact: {
    heading: "Have something in mind? Let's talk.",
    invitation:
      "If you have a project, an opportunity, or a question about my work, I'd be glad to hear from you.",
    // Your email address isn't here because everything in this file is public.
    // The README explains how to set it privately.
  },

  closing: 'Thanks for taking a look.',
}

// `icon` must match a key in src/components/ui/SocialLinks.jsx.
export const socialLinks = [
  { icon: 'github', label: 'GitHub', href: 'https://github.com/ostrichhh' },
  {
    icon: 'linkedin',
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/marc-aron-rescupin-30188628a/',
  },
  { icon: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/eyyondev/' },
]
