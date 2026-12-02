import{FOUNDATION,requireFoundation}from'/foundation.js';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import {getAuth,GoogleAuthProvider,signInWithPopup,signInWithRedirect,getRedirectResult,onAuthStateChanged,signOut} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import {getFirestore,doc,getDoc,getDocFromServer,setDoc,deleteDoc,collection,getDocs,serverTimestamp,Timestamp,writeBatch,updateDoc} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
export async function connect(){
const response=await fetch('/__/firebase/init.json',{cache:'no-store'});if(!response.ok)throw Error('Firebase ainda não configurado.');const config=await response.json();requireFoundation(config);const app=initializeApp(config);const auth=getAuth(app),db=getFirestore(app,FOUNDATION.databaseId);return {auth,db,projectId:config.projectId,databaseId:FOUNDATION.databaseId};
}
export {GoogleAuthProvider,signInWithPopup,signInWithRedirect,getRedirectResult,onAuthStateChanged,signOut,doc,getDoc,getDocFromServer,setDoc,deleteDoc,collection,getDocs,serverTimestamp,Timestamp,writeBatch,updateDoc};