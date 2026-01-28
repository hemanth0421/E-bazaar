// js/cart.js - Cart Management
import { db, auth } from './config.js';
import { doc, setDoc, getDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.0.0/firebase-firestore.js";

const CART_KEY = 'ecommerce_cart';

// Get cart from localStorage
export function getCart() {
  const cart = localStorage.getItem(CART_KEY);
  return cart ? JSON.parse(cart) : [];
}

// Save cart to localStorage
function saveCartLocal(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}

// Add item to cart
export function addToCart(product) {
  const cart = getCart();
  const existingItem = cart.find(item => item.id === product.id);
  
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: 1
    });
  }
  
  saveCartLocal(cart);
  return cart;
}

// Remove item from cart
export function removeFromCart(productId) {
  let cart = getCart();
  cart = cart.filter(item => item.id !== productId);
  saveCartLocal(cart);
  return cart;
}

// Update item quantity
export function updateQuantity(productId, quantity) {
  const cart = getCart();
  const item = cart.find(item => item.id === productId);
  
  if (item) {
    if (quantity <= 0) {
      return removeFromCart(productId);
    }
    item.quantity = quantity;
    saveCartLocal(cart);
  }
  
  return cart;
}

// Clear cart
export function clearCart() {
  localStorage.removeItem(CART_KEY);
}

// Get cart total
export function getCartTotal() {
  const cart = getCart();
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// Save cart to Firestore (for persistence across devices)
export async function saveCartToFirestore() {
  const user = auth.currentUser;
  if (!user) return;
  
  const cart = getCart();
  try {
    await setDoc(doc(db, 'carts', user.uid), {
      items: cart,
      updatedAt: new Date()
    });
  } catch (error) {
    console.error('Error saving cart to Firestore:', error);
  }
}

// Load cart from Firestore
export async function loadCartFromFirestore() {
  const user = auth.currentUser;
  if (!user) return [];
  
  try {
    const docSnap = await getDoc(doc(db, 'carts', user.uid));
    if (docSnap.exists()) {
      const items = docSnap.data().items;
      saveCartLocal(items);
      return items;
    }
  } catch (error) {
    console.error('Error loading cart from Firestore:', error);
  }
  
  return getCart();
}

// Clear cart from Firestore
export async function clearCartFirestore() {
  const user = auth.currentUser;
  if (!user) return;
  
  try {
    await deleteDoc(doc(db, 'carts', user.uid));
  } catch (error) {
    console.error('Error clearing Firestore cart:', error);
  }
}