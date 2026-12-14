importScripts("https://www.gstatic.com/firebasejs/10.7.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.7.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyB3SVAk_6TV1koGhyd21i1qZ750vD8mv54",
  authDomain: "route-d14fa.firebaseapp.com",
  projectId: "route-d14fa",
  storageBucket: "route-d14fa.firebasestorage.app",
  messagingSenderId: "391701480450",
  appId: "1:391701480450:web:f3a14e18371eeaa7ddd31b",
  measurementId: "G-YCP6X6XJT5"
});

const messaging = firebase.messaging();

// ✅ Background Notifications
messaging.onBackgroundMessage((payload) => {
  console.log("[SW] Background message:", payload);

  self.registration.showNotification(
    payload.data?.title || "New Notification",
    {
      body: payload.data?.body || "You have a message",
      icon: "/firebase-logo.png"
    }
  );
});