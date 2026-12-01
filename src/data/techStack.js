import { Smile, Workflow } from 'lucide-react'
import { GrMysql } from 'react-icons/gr'
import {
  SiClaudecode,
  SiCss,
  SiCursor,
  SiDjango,
  SiExpo,
  SiGit,
  SiGithub,
  SiHtml5,
  SiJavascript,
  SiMeta,
  SiOllama,
  SiPostgresql,
  SiPython,
  SiReact,
} from 'react-icons/si'
import { VscVscode } from 'react-icons/vsc'

// `usedIn` lists project ids from projects.js. It controls which technologies
// are highlighted when a visitor picks a project. Leave `usedIn` out for
// general tools, so they're never dimmed.
export const techStack = [
  {
    category: 'Frontend',
    items: [
      { name: 'React.js', icon: SiReact, usedIn: ['alalai', 'nrms'] },
      { name: 'JavaScript', icon: SiJavascript, usedIn: ['alalai', 'nrms'] },
      { name: 'HTML', icon: SiHtml5, usedIn: ['alalai', 'nrms'] },
      { name: 'CSS', icon: SiCss, usedIn: ['alalai', 'nrms'] },
    ],
  },
  {
    category: 'Mobile Development',
    items: [
      { name: 'React Native', icon: SiReact, usedIn: ['alalai', 'nutrininja'] },
      { name: 'Expo', icon: SiExpo, usedIn: ['alalai', 'nutrininja'] },
    ],
  },
  {
    category: 'Backend',
    items: [
      { name: 'Django', icon: SiDjango, usedIn: ['alalai', 'nrms'] },
      { name: 'Python', icon: SiPython, usedIn: ['alalai', 'nrms'] },
    ],
  },
  {
    category: 'Database',
    items: [
      { name: 'PostgreSQL', icon: SiPostgresql, usedIn: ['alalai'] },
      { name: 'MySQL', icon: GrMysql, usedIn: [] },
    ],
  },
  {
    category: 'AI & Machine Learning',
    items: [
      { name: 'Ollama', icon: SiOllama, usedIn: ['alalai'] },
      { name: 'Llama', icon: SiMeta, usedIn: ['alalai'] },
      { name: 'AI Integration', icon: Workflow, usedIn: ['alalai', 'nutrininja'] },
      { name: 'Sentiment Analysis', icon: Smile, usedIn: ['alalai'] },
    ],
  },
  {
    category: 'Tools',
    items: [
      { name: 'Git', icon: SiGit },
      { name: 'GitHub', icon: SiGithub },
      { name: 'VS Code', icon: VscVscode },
      { name: 'Claude Code', icon: SiClaudecode },
      { name: 'Cursor', icon: SiCursor },
    ],
  },
]
