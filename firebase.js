require("dotenv").config();

const firebase = process.env.FIREBASE;
if (!firebase) {
  throw new Error("FIREBASE path not defined in .env");
}

const admin = require("firebase-admin");
const serviceAccount = require(firebase);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();
module.exports = { db };
