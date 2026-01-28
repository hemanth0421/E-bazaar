// js/auth.js - Authentication
import { auth, db } from './config.js';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.0.0/firebase-auth.js";
import { doc, setDoc, getDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.0.0/firebase-firestore.js";

// Sign up (defaults to customer role)
export async function signup(email, password) {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Create user document in Firestore with customer role
    await setDoc(doc(db, 'users', user.uid), {
      email: user.email,
      role: 'customer', // Default role
      createdAt: serverTimestamp()
    });

    // Store role in localStorage
    localStorage.setItem('userRole', 'customer');

    return user;
  } catch (error) {
    throw new Error(error.message);
  }
}

// Sign up as seller
export async function signupAsSeller(email, password, businessName = '') {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Create user document in Firestore with seller role
    const userData = {
      email: user.email,
      role: 'seller',
      createdAt: serverTimestamp()
    };

    // Add business name if provided
    if (businessName) {
      userData.businessName = businessName;
    }

    await setDoc(doc(db, 'users', user.uid), userData);

    // Store role in localStorage
    localStorage.setItem('userRole', 'seller');

    return user;
  } catch (error) {
    throw new Error(error.message);
  }
}


// Log in
export async function login(email, password) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Fetch user role from Firestore
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    if (userDoc.exists()) {
      const role = userDoc.data().role || 'customer';
      localStorage.setItem('userRole', role);
    } else {
      // If no user document, create one with customer role
      await setDoc(doc(db, 'users', user.uid), {
        email: user.email,
        role: 'customer',
        createdAt: serverTimestamp()
      });
      localStorage.setItem('userRole', 'customer');
    }

    return userCredential.user;
  } catch (error) {
    throw new Error(error.message);
  }
}

// Log out
export async function logout() {
  try {
    await signOut(auth);
    localStorage.removeItem('userRole');
  } catch (error) {
    throw new Error(error.message);
  }
}

// Check auth state
export function onUserStateChange(callback) {
  return onAuthStateChanged(auth, callback);
}

// Get current user
export function getCurrentUser() {
  return auth.currentUser;
}

// Get user role
export function getUserRole() {
  return localStorage.getItem('userRole') || 'customer';
}

// Check if user is seller
export function isSeller() {
  return getUserRole() === 'seller';
}

// Check if user is customer
export function isCustomer() {
  return getUserRole() === 'customer';
}

// Verify user role from Firestore
export async function verifyUserRole() {
  const user = getCurrentUser();
  if (!user) return null;

  try {
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    if (userDoc.exists()) {
      const role = userDoc.data().role || 'customer';
      localStorage.setItem('userRole', role);
      return role;
    }
    return 'customer';
  } catch (error) {
    console.error('Error verifying role:', error);
    return 'customer';
  }
}