// js/products.js - Product Management
import { db } from './config.js';
import { collection, getDocs, query, where } from "https://www.gstatic.com/firebasejs/10.0.0/firebase-firestore.js";

// Fetch all products
export async function getProducts() {
  try {
    const querySnapshot = await getDocs(collection(db, 'products'));
    const products = [];
    querySnapshot.forEach(doc => {
      products.push({ id: doc.id, ...doc.data() });
    });
    return products;
  } catch (error) {
    console.error('Error fetching products:', error);
    return [];
  }
}

// Fetch product by ID
export async function getProductById(productId) {
  try {
    const querySnapshot = await getDocs(
      query(collection(db, 'products'), where('__name__', '==', productId))
    );
    if (!querySnapshot.empty) {
      return { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() };
    }
    return null;
  } catch (error) {
    console.error('Error fetching product:', error);
    return null;
  }
}

// Fetch products by category
export async function getProductsByCategory(category) {
  try {
    const querySnapshot = await getDocs(
      query(collection(db, 'products'), where('category', '==', category))
    );
    const products = [];
    querySnapshot.forEach(doc => {
      products.push({ id: doc.id, ...doc.data() });
    });
    return products;
  } catch (error) {
    console.error('Error fetching products by category:', error);
    return [];
  }
}