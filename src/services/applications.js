import { doc, getDoc, setDoc, collection, getDocs, updateDoc, query, orderBy, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase/config'
// Deterministic ID (uid + course) blocks duplicate submissions; rules enforce create-only.
export async function submitApplication(uid, data) {
  const ref = doc(db, 'applications', `${uid}_${data.courseId}`)
  if ((await getDoc(ref)).exists()) throw new Error('You have already applied for this course.')
  await setDoc(ref, { ...data, uid, status: 'new', createdAt: serverTimestamp() })
}
export async function listApplications() {
  const s = await getDocs(query(collection(db, 'applications'), orderBy('createdAt', 'desc')))
  return s.docs.map(d => ({ id: d.id, ...d.data() }))
}
export const setApplicationStatus = (id, status) => updateDoc(doc(db, 'applications', id), { status })
