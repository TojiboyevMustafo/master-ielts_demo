import { lazy, Suspense } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import MiniLayout from './layouts/MiniLayout';
import Home from './pages/Home/Home';
import More from './pages/Home/More';
import Courses from './pages/Courses/Courses';
import CourseDetail from './pages/Courses/CourseDetail';
import Mentors from './pages/Mentors/Mentors';
import Branches from './pages/Branches/Branches';
import Apply from './pages/Apply/Apply';
import About from './pages/About/About';
import Contact from './pages/Contact/Contact';
import Announcements from './pages/Announcements/Announcements';
import { EmptyState, SkeletonList } from './components/ui';

// Admin code is split out so the Mini App bundle stays small.
const AdminRoutes = lazy(() => import('./pages/Admin/AdminRoutes'));

export default function App() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-xl p-4"><SkeletonList n={2} /></div>}>
      <Routes>
        <Route element={<MiniLayout />}>
          <Route index element={<Home />} />
          <Route path="courses" element={<Courses />} />
          <Route path="courses/:id" element={<CourseDetail />} />
          <Route path="mentors" element={<Mentors />} />
          <Route path="branches" element={<Branches />} />
          <Route path="apply" element={<Apply />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="announcements" element={<Announcements />} />
          <Route path="more" element={<More />} />
          <Route path="*" element={<EmptyState title="Page not found" action={<Link to="/" className="btn btn-primary">Go home</Link>} />} />
        </Route>
        <Route path="admin/*" element={<AdminRoutes />} />
      </Routes>
    </Suspense>
  );
}
