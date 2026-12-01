// In page order, so the active marker moves steadily as you scroll.
export const navItems = [
  { id: 'home', label: 'Home' },
  { id: 'stack', label: 'Tech Stack' },
  { id: 'projects', label: 'Projects' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
]

// Every section the scroll tracker watches. Sections that aren't in the menu
// are listed too, so the menu doesn't highlight the wrong item.
export const sectionIds = ['home', 'stack', 'projects', 'learning', 'about', 'contact']
