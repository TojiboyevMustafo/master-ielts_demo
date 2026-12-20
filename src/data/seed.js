// Seed content. Only publicly advertised facts are used; anything unconfirmed is "To be confirmed".
const TBC = 'To be confirmed';
const now = Date.now();
const ago = (h) => new Date(now - h * 3600e3).toISOString();

export const seedCourses = [
  { id: 'ielts-standard', order: 1, published: true, name: 'IELTS Standard', level: 'Elementary to IELTS', duration: '6–9 months', format: 'Lessons every two days, 2 hours each', description: 'A full pathway for learners starting at Elementary level and working toward IELTS level.' },
  { id: 'ielts-intensive', order: 2, published: true, name: 'IELTS Intensive', level: 'Pre-Intermediate to IELTS', duration: '3–4 months', format: '2 or 4 hours of lessons daily', description: 'A faster route to IELTS level for learners who already have a Pre-Intermediate foundation.' },
  { id: 'ielts-pro', order: 3, published: true, name: 'IELTS Pro', level: 'Pre-IELTS to IELTS', duration: '2 months', format: '4 hours of lessons daily', description: 'The most compact program, for learners who are close to IELTS level.' },
  { id: 'cefr-c1', order: 4, published: true, name: 'CEFR C1', level: 'CEFR C1', duration: TBC, format: TBC, description: 'Preparation for the CEFR C1 level.' },
  { id: 'business-speaking', order: 5, published: true, name: 'Business Speaking', level: TBC, duration: TBC, format: TBC, description: 'English communication for business environments.' },
];

export const seedMentors = [
  { id: 'sherzod-mutalipov', order: 1, published: true, demo: false, name: 'Sherzod Mutalipov', role: 'Founder and methodology developer', subjects: TBC, experience: TBC, photoUrl: '', bio: 'Founder of MASTER IELTS and developer of the center’s teaching methodology.' },
  { id: 'sarvar-tolipov', order: 2, published: true, demo: true, name: 'Sarvar Tolipov', role: 'Mentor', subjects: TBC, experience: TBC, photoUrl: '', bio: 'Demo content: biography to be provided by the center.' },
  { id: 'abdulloh-yusufxojayev', order: 3, published: true, demo: true, name: 'Abdulloh Yusufxo‘jayev', role: 'Mentor', subjects: TBC, experience: TBC, photoUrl: '', bio: 'Demo content: biography to be provided by the center.' },
  { id: 'abdulloh-abdugganiyev', order: 4, published: true, demo: true, name: 'Abdulloh Abdug‘aniyev', role: 'Mentor', subjects: TBC, experience: TBC, photoUrl: '', bio: 'Demo content: biography to be provided by the center.' },
];

export const seedBranches = [
  { id: 'yunusobod', order: 1, active: true, name: 'Yunusobod', phone: '+998908222228', address: TBC, hours: TBC, mapUrl: '' },
  { id: 'novza', order: 2, active: true, name: 'Novza', phone: '+998917777733', address: TBC, hours: TBC, mapUrl: '' },
  { id: 'beruniy', order: 3, active: true, name: 'Beruniy', phone: '+998885555577', address: TBC, hours: TBC, mapUrl: '' },
];

export const seedAnnouncements = [
  { id: 'demo-welcome', published: true, demo: true, title: 'Welcome to the MASTER IELTS Mini App', body: 'Demo content: this is a sample announcement. Center staff publish real announcements from the admin panel.', createdAt: ago(1) },
];

export const seeds = { courses: seedCourses, mentors: seedMentors, branches: seedBranches, announcements: seedAnnouncements };

/** Clearly fake applications so the demo admin panel is not empty. */
export function demoApplications() {
  const mk = (i, name, phone, ci, bi, status, h) => ({
    id: `demo-app-${i}`, appId: `DEMO-00${i}`, fullName: name, phone,
    courseId: seedCourses[ci].id, courseName: seedCourses[ci].name,
    branchId: seedBranches[bi].id, branchName: seedBranches[bi].name,
    status, createdAt: ago(h), isDemo: true, source: 'demo',
  });
  return [
    mk(1, 'Demo Student A', '+998900000001', 0, 0, 'New', 2),
    mk(2, 'Demo Student B', '+998900000002', 1, 1, 'New', 9),
    mk(3, 'Demo Student C', '+998900000003', 2, 2, 'Contacted', 30),
    mk(4, 'Demo Student D', '+998900000004', 3, 0, 'Accepted', 55),
    mk(5, 'Demo Student E', '+998900000005', 4, 1, 'Rejected', 80),
    mk(6, 'Demo Student F', '+998900000006', 0, 2, 'Contacted', 120),
  ];
}
