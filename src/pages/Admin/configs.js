// Declarative config for the generic content manager. Add a field here and it appears in the admin form.
const common = { order: { key: 'order', label: 'Display order', type: 'number', hint: 'Lower numbers appear first.' } };

export const CONFIGS = {
  courses: {
    col: 'courses', title: 'Courses', singular: 'course', flag: 'published', onLabel: 'Published', offLabel: 'Unpublished',
    row: (r) => ({ title: r.name, sub: [r.level, r.duration].filter(Boolean).join(' · ') }),
    fields: [
      { key: 'name', label: 'Course name', required: true },
      { key: 'description', label: 'Description', type: 'textarea', required: true },
      { key: 'level', label: 'Target level' }, { key: 'duration', label: 'Advertised duration' }, { key: 'format', label: 'Lesson format' },
      common.order,
    ],
  },
  mentors: {
    col: 'mentors', title: 'Mentors', singular: 'mentor', flag: 'published', onLabel: 'Published', offLabel: 'Unpublished',
    row: (r) => ({ title: r.name, sub: r.role, image: r.photoUrl, demo: r.demo }),
    fields: [
      { key: 'name', label: 'Full name', required: true }, { key: 'role', label: 'Role' },
      { key: 'photoUrl', label: 'Photo', type: 'image' },
      { key: 'bio', label: 'Biography', type: 'textarea' },
      { key: 'subjects', label: 'Teaching subjects', hint: 'Separate with commas.' }, { key: 'experience', label: 'Experience' },
      common.order,
      { key: 'demo', label: 'Mark as demo content (shows a “Demo content” label)', type: 'boolean' },
    ],
  },
  branches: {
    col: 'branches', title: 'Branches', singular: 'branch', flag: 'active', onLabel: 'Active', offLabel: 'Inactive',
    row: (r) => ({ title: r.name, sub: r.phone }),
    fields: [
      { key: 'name', label: 'Branch name', required: true },
      { key: 'phone', label: 'Phone', type: 'tel', required: true, hint: 'International format, e.g. +998901234567' },
      { key: 'address', label: 'Address' }, { key: 'hours', label: 'Opening hours' },
      { key: 'mapUrl', label: 'Map link', type: 'url', hint: 'A full https:// link (Google Maps, Yandex Maps…).' },
      common.order,
    ],
  },
  announcements: {
    col: 'announcements', title: 'Announcements', singular: 'announcement', flag: 'published', onLabel: 'Published', offLabel: 'Unpublished',
    row: (r) => ({ title: r.title, sub: (r.body || '').slice(0, 90), demo: r.demo }),
    fields: [
      { key: 'title', label: 'Title', required: true }, { key: 'body', label: 'Text', type: 'textarea', required: true },
      { key: 'demo', label: 'Mark as demo content', type: 'boolean' },
    ],
  },
};
