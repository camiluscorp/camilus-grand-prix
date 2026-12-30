// La configuración web identifica el proyecto; la autorización reside en Firestore Rules.
// Completa VITE_FIREBASE_API_KEY en .env.local antes de compilar.
// Pruebas aisladas: solo Vite en modo desarrollo y un proyecto demo local.
export const usarEmuladores = import.meta.env.DEV && import.meta.env.VITE_FIREBASE_EMULATORS === 'true';
const configuracionReal = {
 apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() || '',
 authDomain: 'camilus-grand-prix.firebaseapp.com',
 projectId: 'camilus-grand-prix',
 storageBucket: 'camilus-grand-prix.firebasestorage.app',
 messagingSenderId: '566687789315',
 appId: '1:566687789315:web:beba54842bf20a3f7f3936',
};
export const firebaseConfig = usarEmuladores ? {
 apiKey:'demo-camilus-gp-key',authDomain:'demo-camilus-gp.firebaseapp.com',projectId:'demo-camilus-gp',
 storageBucket:'demo-camilus-gp.appspot.com',messagingSenderId:'123456789',appId:'1:123456789:web:demo',
} : configuracionReal;
export const firebaseConfigurado = !!firebaseConfig.apiKey && !/^x+$/i.test(firebaseConfig.apiKey) && !firebaseConfig.apiKey.includes('TU_API_KEY');
