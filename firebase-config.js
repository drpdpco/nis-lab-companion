/* NIS Lab Companion settings.
   While apiKey starts with "PASTE", the app runs in DEMO MODE: sample accounts,
   and all data stays in the visitor's own browser.
   Fill these in (see README.md) to give teachers and students shared, real logins. */
window.NIS_CONFIG = {
  // Firebase console → Project settings → General → Your apps → Web app → "firebaseConfig"
  firebase: {
    apiKey: "PASTE_YOUR_API_KEY",
    authDomain: "your-project.firebaseapp.com",
    projectId: "your-project",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "000000000000",
    appId: "1:000000000000:web:0000000000000000"
  },

  // People who become ADMIN when they register with these emails (write them in lower case).
  // Put the same emails in firestore.rules → isAdminEmail().
  adminEmails: ["admin@yourcollege.edu"],

  // Shown on the sign-in page and the top bar.
  institute: "Your Polytechnic"
};
