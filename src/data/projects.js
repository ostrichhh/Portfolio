import nrmsImage from '../assets/projects/nrms.png'
import nutriNinjaImage from '../assets/projects/nutrininja.png'

// To add a screenshot, put the file in src/assets/projects, import it above,
// and set `image` and `imageAlt`.
//
// `surface` sets the background design behind the preview: mist (dots),
// black (rings) or silver (ruled lines). The designs are in ProjectVisual.jsx.
// Leave `sourceUrl` or `liveUrl` null to hide that button.

export const projects = [
  {
    id: 'alalai',
    name: 'AlalAI',
    fullName: 'AlalAI',
    tagline: 'Concern management platform',
    summary:
      'A web and mobile platform for managing concerns, inquiries, requests, and complaints, with AI and multilingual support.',
    description:
      'A web and mobile-based platform designed to manage concerns, inquiries, requests, and complaints for the National Commission of Senior Citizens Regional Office I. It integrates AI-powered sentiment analysis, urgency detection, classification, and multilingual support.',
    highlights: [
      'A React web app and a React Native mobile app that share a Django backend.',
      'NLLB-200 translates Tagalog and Ilocano messages into English.',
      'A locally hosted Llama model classifies messages and suggests how urgent they are.',
      'Sentiment analysis labels written feedback, and staff can correct the result.',
    ],
    technologies: [
      'React',
      'React Native',
      'Django',
      'PostgreSQL',
      'Ollama',
      'Llama',
      'NLLB-200',
      'MinIO',
    ],
    surface: 'mist',
    image: null,
    imageAlt: '',
    liveUrl: null,
    sourceUrl: null,
  },
  {
    id: 'nutrininja',
    name: 'NutriNinja',
    fullName: 'NutriNinja',
    tagline: 'AI meal plan generator',
    summary:
      'A mobile app that uses AI to create meal plans based on body type, fitness goals, and dietary needs.',
    description:
      'A mobile-oriented meal planning application that uses AI to generate personalized meal plans and provide a convenient user experience.',
    highlights: [
      'Google Gemini creates meal plans based on body type, fitness goals, and dietary needs.',
      'Users can plan for cutting, bulking, or maintaining their weight.',
      'Meal plans are available in English, Tagalog, and Ilocano.',
      'Saved meal plans can be viewed and managed later.',
    ],
    technologies: [
      'React Native',
      'Expo',
      'TypeScript',
      'Google Gemini',
      'React Native Paper',
    ],
    surface: 'black',
    image: nutriNinjaImage,
    imageAlt:
      'NutriNinja on two phones: the form for generating a meal plan, and the meal plan history',
    liveUrl: null,
    sourceUrl:
      'https://github.com/ostrichhh/NutriNinja-Customized-Meal-Plan-Generator-React-Native',
  },
  {
    id: 'nrms',
    name: 'NRMS',
    fullName: 'Notarial Register Management System (NRMS)',
    tagline: 'Notarial Register Management System',
    summary:
      'A web system that manages notarial records, from client intake to the final register entry.',
    description:
      'A digital system designed to organize and manage notarial register records and related workflows, from client intake to the final register entry.',
    highlights: [
      'Secretaries prepare draft entries, and attorneys review and finalize them.',
      'Entry, page, and book numbers are assigned automatically.',
      'Admins, secretaries, and attorneys each have their own level of access.',
      'Includes search, PDF export, archiving, and audit logs.',
    ],
    technologies: ['React', 'Django REST Framework', 'SQLite'],
    surface: 'silver',
    image: nrmsImage,
    imageAlt:
      'NRMS dashboard with entry totals, a monthly volume chart, and the types of notarial acts',
    liveUrl: null,
    sourceUrl: 'https://github.com/ostrichhh/Notarial-Register-Management-System-NRMS-',
  },
]
