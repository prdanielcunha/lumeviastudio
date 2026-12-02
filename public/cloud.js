import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import {getAuth,GoogleAuthProvider,signInWithPopup,signInWithRedirect,getRedirectResult,onAuthStateChanged,signOut,signInAnonymously} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import {getFirestore,doc,getDoc,setDoc,deleteDoc,collection,getDocs,serverTimestamp,Timestamp,writeBatch,onSnapshot,runTransaction} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
export async function connect(){
const response=await fetch('/__/firebase/init.json',{cache:'no-store'});if(!response.ok)throw Error('Firebase ainda não configurado.');const config=await response.json();if(!config.projectId||!config.apiKey)throw Error('Configuração Firebase incompleta.');const app=initializeApp(config);const auth=getAuth(app),db=getFirestore(app);return {auth,db};
}
export {GoogleAuthProvider,signInWithPopup,signInWithRedirect,getRedirectResult,onAuthStateChanged,signOut,signInAnonymously,doc,getDoc,setDoc,deleteDoc,collection,getDocs,serverTimestamp,Timestamp,writeBatch,onSnapshot,runTransaction};
