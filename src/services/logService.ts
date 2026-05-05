import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  onSnapshot, 
  setDoc, 
  doc, 
  getDoc,
  updateDoc,
  deleteDoc,
  Timestamp,
  serverTimestamp 
} from "firebase/firestore";
import { db, auth } from "../lib/firebase";
import { OperationType, GlucoseLog, NutritionLog, InsulinLog, UserProfile } from "../types";

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// User Profile
export async function ensureUserProfile(user: any) {
  const userRef = doc(db, 'users', user.uid);
  try {
    const userDoc = await getDoc(userRef);
    if (!userDoc.exists()) {
      const profile: UserProfile = {
        uid: user.uid,
        email: user.email!,
        displayName: user.displayName || 'User',
        targetGlucoseMin: 70,
        targetGlucoseMax: 180,
        insulinToCarbRatio: 15,
        createdAt: new Date().toISOString(),
        isPremium: false
      };
      await setDoc(userRef, profile);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
  }
}

// Subscribe to Glucose Logs
export function subscribeGlucoseLogs(userId: string, callback: (logs: GlucoseLog[]) => void) {
  const path = `users/${userId}/glucoseLogs`;
  const q = query(
    collection(db, path),
    orderBy("timestamp", "desc"),
    limit(50)
  );

  return onSnapshot(q, (snapshot) => {
    const logs = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as GlucoseLog[];
    callback(logs);
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, path);
  });
}

// Methods for adding logs
export async function addGlucoseLog(userId: string, value: number, note = "") {
  const path = `users/${userId}/glucoseLogs`;
  try {
    await addDoc(collection(db, path), {
      userId,
      value,
      note,
      timestamp: serverTimestamp(),
      tags: []
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function addNutritionLog(userId: string, data: Partial<NutritionLog>) {
  const path = `users/${userId}/nutritionLogs`;
  try {
    await addDoc(collection(db, path), {
      ...data,
      userId,
      timestamp: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function addInsulinLog(userId: string, units: number, type: 'Bolus' | 'Basal') {
  const path = `users/${userId}/insulinLogs`;
  try {
    await addDoc(collection(db, path), {
      userId,
      units,
      type,
      timestamp: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// Generic subscriptions for other collections
export function subscribeNutritionLogs(userId: string, callback: (logs: NutritionLog[]) => void) {
  const path = `users/${userId}/nutritionLogs`;
  const q = query(collection(db, path), orderBy("timestamp", "desc"), limit(20));
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as NutritionLog[]);
  }, (err) => handleFirestoreError(err, OperationType.GET, path));
}

export function subscribeInsulinLogs(userId: string, callback: (logs: InsulinLog[]) => void) {
  const path = `users/${userId}/insulinLogs`;
  const q = query(collection(db, path), orderBy("timestamp", "desc"), limit(20));
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as InsulinLog[]);
  }, (err) => handleFirestoreError(err, OperationType.GET, path));
}
