const firebaseConfig = {
  apiKey: "AIzaSyB3SVAk_6TV1koGhyd21i1qZ750vD8mv54",
  authDomain: "route-d14fa.firebaseapp.com",
  projectId: "route-d14fa",
  storageBucket: "route-d14fa.firebasestorage.app",
  messagingSenderId: "391701480450",
  appId: "1:391701480450:web:f3a14e18371eeaa7ddd31b",
  measurementId: "G-YCP6X6XJT5"
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

export { messaging };