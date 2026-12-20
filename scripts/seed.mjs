// Seeds the initial courses, mentors and branches into Firestore (existing documents are NOT overwritten).
// Usage: GOOGLE_APPLICATION_CREDENTIALS=./serviceAccount.json FIREBASE_PROJECT_ID=your-id npm run seed
import admin from 'firebase-admin';
import { seedCourses, seedMentors, seedBranches } from '../src/data/seed.js';

if (!process.env.FIREBASE_PROJECT_ID) { console.error('Set FIREBASE_PROJECT_ID (and GOOGLE_APPLICATION_CREDENTIALS).'); process.exit(1); }
admin.initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID });
const db = admin.firestore();
const ts = admin.firestore.FieldValue.serverTimestamp();

for (const [col, rows] of [['courses', seedCourses], ['mentors', seedMentors], ['branches', seedBranches]]) {
  for (const { id, ...data } of rows) {
    const ref = db.doc(`${col}/${id}`);
    if ((await ref.get()).exists) { console.log(`skip   ${col}/${id}`); continue; }
    await ref.set({ ...data, createdAt: ts, updatedAt: ts });
    console.log(`create ${col}/${id}`);
  }
}
console.log('Done.');
