// js/seller-products.js - Seller Product Management
import { db } from './config.js';
import { getCurrentUser } from './auth.js';
import {
    collection,
    addDoc,
    getDocs,
    getDoc,
    updateDoc,
    deleteDoc,
    doc,
    serverTimestamp,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/10.0.0/firebase-firestore.js";

// Add a new product
export async function addProduct(productData) {
    try {
        const user = getCurrentUser();
        if (!user) throw new Error('User not authenticated');

        const productsRef = collection(db, 'products');

        const newProduct = {
            ...productData,
            sellerId: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        };

        const docRef = await addDoc(productsRef, newProduct);
        console.log('Product added with ID:', docRef.id);
        return docRef.id;
    } catch (error) {
        console.error('Error adding product:', error);
        throw error;
    }
}

// Update an existing product
export async function updateProduct(productId, productData) {
    try {
        const user = getCurrentUser();
        if (!user) throw new Error('User not authenticated');

        const productRef = doc(db, 'products', productId);

        const updatedProduct = {
            ...productData,
            updatedAt: serverTimestamp()
        };

        await updateDoc(productRef, updatedProduct);
        console.log('Product updated:', productId);
        return productId;
    } catch (error) {
        console.error('Error updating product:', error);
        throw error;
    }
}

// Delete a product
export async function deleteProduct(productId) {
    try {
        const user = getCurrentUser();
        if (!user) throw new Error('User not authenticated');

        const productRef = doc(db, 'products', productId);
        await deleteDoc(productRef);
        console.log('Product deleted:', productId);
        return productId;
    } catch (error) {
        console.error('Error deleting product:', error);
        throw error;
    }
}

// Update product stock
export async function updateStock(productId, newStock) {
    try {
        const user = getCurrentUser();
        if (!user) throw new Error('User not authenticated');

        const productRef = doc(db, 'products', productId);

        await updateDoc(productRef, {
            stock: newStock,
            updatedAt: serverTimestamp()
        });

        console.log('Stock updated for product:', productId, 'New stock:', newStock);
        return productId;
    } catch (error) {
        console.error('Error updating stock:', error);
        throw error;
    }
}

// Get all products (for seller dashboard)
export async function getProducts() {
    try {
        const productsRef = collection(db, 'products');
        const querySnapshot = await getDocs(productsRef);

        const products = [];
        querySnapshot.forEach(doc => {
            products.push({ id: doc.id, ...doc.data() });
        });

        // Sort by createdAt (newest first) in JavaScript
        products.sort((a, b) => {
            if (!a.createdAt || !b.createdAt) return 0;
            return b.createdAt.seconds - a.createdAt.seconds;
        });

        console.log('Loaded products:', products.length);
        return products;
    } catch (error) {
        console.error('Error fetching products:', error);
        return [];
    }
}

// Get single product
export async function getProduct(productId) {
    try {
        const productRef = doc(db, 'products', productId);
        const productDoc = await getDoc(productRef);

        if (productDoc.exists()) {
            return { id: productDoc.id, ...productDoc.data() };
        } else {
            throw new Error('Product not found');
        }
    } catch (error) {
        console.error('Error fetching product:', error);
        throw error;
    }
}

// Get products by seller
export async function getSellerProducts(sellerId) {
    try {
        const productsRef = collection(db, 'products');
        const querySnapshot = await getDocs(productsRef);

        const products = [];
        querySnapshot.forEach(doc => {
            const data = doc.data();
            if (data.sellerId === sellerId) {
                products.push({ id: doc.id, ...data });
            }
        });

        console.log('Loaded seller products:', products.length);
        return products;
    } catch (error) {
        console.error('Error fetching seller products:', error);
        return [];
    }
}
