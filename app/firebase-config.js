// Firebase web config for the "Grafiti Hati phone" web app in the shared project mrc-photobooth. Public by design; access is guarded by firestore.rules.
export const firebaseConfig = {
  "projectId": "mrc-photobooth",
  "appId": "1:38710165754:web:3bcdca22a8e4f1111f4943",
  "databaseURL": "https://mrc-photobooth-default-rtdb.asia-southeast1.firebasedatabase.app",
  "storageBucket": "mrc-photobooth.firebasestorage.app",
  "apiKey": "AIzaSyAf62ZLNR_HYP5z2p62DGMWWc6fpZOgg8E",
  "authDomain": "mrc-photobooth.firebaseapp.com",
  "messagingSenderId": "38710165754",
  "projectNumber": "38710165754",
  "version": "2"
};
// Named Firestore database for this event. Never "(default)": that one belongs to the photobooth.
export const firebaseDatabaseId = "graffiti-hati";
