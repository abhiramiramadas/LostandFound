const firebaseConfig = {
  apiKey: "AIzaSyASEF6hdQW2iYNN-CX_tpkmXJvxmsdmd8c",
  authDomain: "lost-found-5cc74.firebaseapp.com",
  projectId: "lost-found-5cc74",
  storageBucket: "lost-found-5cc74.firebasestorage.app",
  messagingSenderId: "1096076471192",
  appId: "1:1096076471192:web:3fa7cd68cac0cca5ea99ed"
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

export const db = firebase.firestore();
export const ITEMS_COLLECTION = "items";