import projects from './projects.js';

// Presentation adapter for the case-study templates. projects.js stays the
// single source of facts; this only maps fields, picks screenshots, and orders.
// The first card spans the full width and the rest sit in pairs, so keep this list odd.
const featureOrder = ['spade-website', 'verge', 'junksterz', 'meridian', 'st-clair'];
// Real screenshots only. Projects without one render without an image.
const images = { 'spade-website': 'spade', meridian: 'meridian', 'st-clair': 'st-clair', verge: 'verge', junksterz: 'junksterz' };
// Intrinsic pixel size of each screenshot, for width/height attributes.
const sizes = { spade: [1265, 648], meridian: [1265, 712], 'st-clair': [1265, 712], verge: [1265, 712], junksterz: [1265, 712] };
const notes = {
  meridian: 'Portfolio demo, not a live medical transport operation. Any demo testimonials inside it are placeholders, not endorsements.',
  'st-clair': 'Independent redesign concept. It does not imply an official client relationship or a production booking system.',
  'spade-website': 'The screenshot shows the public website. Internal application screens are not publicly displayed.'
};
const groups = { 'spade-website': 'Websites', xtraviral: 'Websites', junksterz: 'Websites', 'st-clair': 'Websites', argus: 'Applications', 'spade-academy': 'Applications', verge: 'Websites', brewfest: 'Applications', 'spade-safety': 'Business Systems', meridian: 'Experiments', jarviz: 'Experiments', lracdimension: 'Experiments' };
const related = { 'spade-website': ['spade-safety', 'verge', 'argus'], 'spade-safety': ['verge', 'spade-website'], verge: ['spade-academy', 'spade-safety'], xtraviral: ['junksterz', 'lracdimension'], junksterz: ['xtraviral', 'st-clair'], argus: ['spade-website', 'spade-academy'], 'spade-academy': ['verge', 'argus'], meridian: ['st-clair', 'spade-academy'], 'st-clair': ['meridian', 'junksterz'], brewfest: ['spade-academy', 'meridian'], jarviz: ['argus', 'spade-safety'], lracdimension: ['xtraviral', 'spade-website'] };
const kinds = { live: 'Application', internal: 'Internal tool', built: 'Application', demo: 'Portfolio demo', concept: 'Redesign concept', plugin: 'WordPress plugin' };

export default projects
  .map((project) => ({
    ...project,
    title: project.name,
    kind: project.kind || kinds[project.status] || 'Project',
    field: project.category,
    tech: project.stack || [],
    features: project.facts || [],
    group: groups[project.slug] || 'Applications',
    related: related[project.slug] || [],
    image: images[project.slug],
    imageWidth: (sizes[images[project.slug]] || [1265, 712])[0],
    imageHeight: (sizes[images[project.slug]] || [1265, 712])[1],
    featured: featureOrder.includes(project.slug),
    role: project.role || 'Design and development',
    context: project.context || project.summary,
    approach: project.approach || project.summary,
    result: project.result || (project.facts || []).join(' · '),
    note: notes[project.slug] || (project.status === 'internal' ? 'Internal tool. Contact me to discuss the implementation.' : null),
    url: project.slug === 'spade-website' ? 'https://spadesecurityservices.com' : project.url,
    linkLabel: project.status === 'demo' ? 'Explore demo' : project.status === 'concept' ? 'Explore concept' : 'Visit website'
  }))
  .sort((a, b) => {
    const ai = featureOrder.indexOf(a.slug), bi = featureOrder.indexOf(b.slug);
    return (ai < 0 ? 100 : ai) - (bi < 0 ? 100 : bi);
  });
