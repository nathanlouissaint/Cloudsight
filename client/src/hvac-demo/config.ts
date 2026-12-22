export const business = {
  name: 'Summit Heating & Cooling', mark: 'S', tagline: 'HEATING & COOLING',
  colors: { navy: '#102e3a', orange: '#e47535', cream: '#f5f4ee' },
  area: 'Your local community and surrounding areas', phone: '(555) 010-0200', email: 'hello@example.test',
  hero: { eyebrow: 'COMFORT FOR EVERY SEASON', title: 'Feel at Home in Every Season.', description: 'From a warm AC to a cold winter morning, get the heating and cooling help your home needs.' },
  services: [
    { slug: 'ac-repair', title: 'Air Conditioning Repair', short: 'Cool comfort when you need it.', description: 'When your AC is running warm, making a strange sound, or not turning on, tell us what is happening and request a visit.', icon: '❄' },
    { slug: 'heating-repair', title: 'Heating Repair', short: 'Help when your heat lets you down.', description: 'If your home is not warming up as expected, share the symptoms and request heating service.', icon: '☀' },
    { slug: 'installation', title: 'HVAC Installation', short: 'Explore the right system for your home.', description: 'Tell us about your home and ask about heating or cooling installation options.', icon: '✳' },
    { slug: 'maintenance', title: 'Preventive Maintenance', short: 'Make a plan for every season.', description: 'Request routine care for your heating and cooling equipment.', icon: '◇' },
  ],
} as const
export type ServiceSlug = typeof business.services[number]['slug']
