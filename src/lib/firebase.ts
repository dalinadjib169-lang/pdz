import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { initializeFirestore, doc, getDocFromServer } from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
}, firebaseConfig.firestoreDatabaseId);
export const googleProvider = new GoogleAuthProvider();

export const loginWithGoogle = async () => {
  try {
    // Check for internet before login
    if (!window.navigator.onLine) {
      throw new Error("لا يوجد اتصال بالإنترنت. يرجى التحقق من شبكتك.");
    }
    return await signInWithPopup(auth, googleProvider);
  } catch (error: any) {
    if (error.code === 'auth/network-request-failed') {
      console.error("Auth Network Error: This often happens due to network restrictions or authorized domain issues.");
      alert("خطأ في الاتصال بالشبكة. يرجى التأكد من استقرار الإنترنت أو تحديث الصفحة.");
      return null;
    }
    if (error.code === 'auth/popup-closed-by-user') {
      console.warn("User closed the login popup.");
      return null;
    }
    if (error.code === 'auth/cancelled-popup-request') {
      console.warn("Multiple login popups requested. Ignoring previous request.");
      return null;
    }
    console.error("Login Error:", error.code, error.message);
    throw error;
  }
};
export const logout = () => signOut(auth);

// Improved error handler as per guidelines
export const handleFirestoreError = (error: any, operationType: string, path: string | null = null) => {
  if (error.code === 'permission-denied') {
    const errorInfo = {
      error: error.message,
      operationType,
      path,
      authInfo: {
        userId: auth.currentUser?.uid || 'unauthenticated',
        email: auth.currentUser?.email || 'N/A',
        emailVerified: auth.currentUser?.emailVerified || false,
        isAnonymous: auth.currentUser?.isAnonymous || false,
        providerInfo: auth.currentUser?.providerData.map(p => ({
          providerId: p.providerId,
          displayName: p.displayName || 'N/A',
          email: p.email || 'N/A'
        })) || []
      }
    };
    console.error("Firestore Error Info:", JSON.stringify(errorInfo, null, 2));
    throw new Error(JSON.stringify(errorInfo));
  }
  throw error;
};

// Critical connection test
async function testConnection() {
  try {
    const result = await getDocFromServer(doc(db, 'test', 'connection'));
    if (result.exists()) {
      console.log("Firebase Connection: Success (Live)");
    }
  } catch (error: any) {
    if (error.code === 'unavailable') {
      console.error("Cloud Firestore is currently unreachable. This might be due to forced offline mode or network restrictions.");
    } else if (error.code === 'auth/unauthorized-domain') {
      console.error("Domain is not authorized in Firebase Console.");
    } else {
      console.error("Firebase Connection Issue:", error.message);
    }
  }
}
testConnection();
