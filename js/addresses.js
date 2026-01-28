// js/addresses.js - Address Management
import { db } from './config.js';
import {
    collection,
    addDoc,
    getDocs,
    doc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.0.0/firebase-firestore.js";
import { getCurrentUser } from './auth.js';

// Save a new address
export async function saveAddress(addressData) {
    try {
        const user = getCurrentUser();
        if (!user) throw new Error('User not authenticated');

        const addressRef = collection(db, 'users', user.uid, 'addresses');

        // If this is set as default, unset other defaults first
        if (addressData.isDefault) {
            await unsetAllDefaults();
        }

        const newAddress = {
            ...addressData,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        };

        const docRef = await addDoc(addressRef, newAddress);
        console.log('Address saved with ID:', docRef.id);
        return docRef.id;
    } catch (error) {
        console.error('Error saving address:', error);
        throw error;
    }
}

// Get all addresses for current user
export async function getAddresses() {
    try {
        const user = getCurrentUser();
        if (!user) return [];

        const addressRef = collection(db, 'users', user.uid, 'addresses');
        const q = query(addressRef, orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);

        const addresses = [];
        querySnapshot.forEach(doc => {
            addresses.push({ id: doc.id, ...doc.data() });
        });

        return addresses;
    } catch (error) {
        console.error('Error fetching addresses:', error);
        return [];
    }
}

// Get default address
export async function getDefaultAddress() {
    try {
        const user = getCurrentUser();
        if (!user) return null;

        const addressRef = collection(db, 'users', user.uid, 'addresses');
        const q = query(addressRef, where('isDefault', '==', true));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
            const doc = querySnapshot.docs[0];
            return { id: doc.id, ...doc.data() };
        }

        return null;
    } catch (error) {
        console.error('Error fetching default address:', error);
        return null;
    }
}

// Set an address as default
export async function setDefaultAddress(addressId) {
    try {
        const user = getCurrentUser();
        if (!user) throw new Error('User not authenticated');

        // Unset all defaults first
        await unsetAllDefaults();

        // Set the new default
        const addressRef = doc(db, 'users', user.uid, 'addresses', addressId);
        await updateDoc(addressRef, {
            isDefault: true,
            updatedAt: serverTimestamp()
        });

        console.log('Default address updated:', addressId);
    } catch (error) {
        console.error('Error setting default address:', error);
        throw error;
    }
}

// Update an existing address
export async function updateAddress(addressId, addressData) {
    try {
        const user = getCurrentUser();
        if (!user) throw new Error('User not authenticated');

        // If setting as default, unset others first
        if (addressData.isDefault) {
            await unsetAllDefaults();
        }

        const addressRef = doc(db, 'users', user.uid, 'addresses', addressId);
        await updateDoc(addressRef, {
            ...addressData,
            updatedAt: serverTimestamp()
        });

        console.log('Address updated:', addressId);
    } catch (error) {
        console.error('Error updating address:', error);
        throw error;
    }
}

// Delete an address
export async function deleteAddress(addressId) {
    try {
        const user = getCurrentUser();
        if (!user) throw new Error('User not authenticated');

        const addressRef = doc(db, 'users', user.uid, 'addresses', addressId);
        await deleteDoc(addressRef);

        console.log('Address deleted:', addressId);
    } catch (error) {
        console.error('Error deleting address:', error);
        throw error;
    }
}

// Helper: Unset all default addresses
async function unsetAllDefaults() {
    try {
        const user = getCurrentUser();
        if (!user) return;

        const addressRef = collection(db, 'users', user.uid, 'addresses');
        const q = query(addressRef, where('isDefault', '==', true));
        const querySnapshot = await getDocs(q);

        const updates = [];
        querySnapshot.forEach(document => {
            const docRef = doc(db, 'users', user.uid, 'addresses', document.id);
            updates.push(updateDoc(docRef, { isDefault: false }));
        });

        await Promise.all(updates);
    } catch (error) {
        console.error('Error unsetting defaults:', error);
    }
}
