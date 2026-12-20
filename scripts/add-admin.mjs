// Authorizes an existing Firebase Auth user as center staff (creates admins/{uid}).
// 1) Create the user in Firebase Console > Authentication (email + password).  2) Run:
//    GOOGLE_APPLICATION_CREDENTIALS=./serviceAccount.json FIREBASE_PROJECT_ID=your-id npm run add-admin -- staff@example.com
import admin from 'firebase-admin';

const email = process.argv[2];
if (!email || !process.env.FIREBASE_PROJECT_ID) { console.error('Usage: FIREBASE_PROJECT_ID=... npm run add-admin -- <email>'); process.exit(1); }
admin.initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID });
const user = await admin.auth().getUserByEmail(email);
await admin.firestore().doc(`admins/${user.uid}`).set({ email, role: 'staff', createdAt: admin.firestore.FieldValue.serverTimestamp() });
console.log(`Authorized ${email} (uid ${user.uid}).`);
