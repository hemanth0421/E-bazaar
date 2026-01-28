// js/checkout.js - Order Management
import { db, auth } from './config.js';
import { collection, addDoc, query, where, getDocs, getDoc, serverTimestamp, updateDoc, doc } from "https://www.gstatic.com/firebasejs/10.0.0/firebase-firestore.js";
import { getCart, clearCart, clearCartFirestore } from './cart.js';

// Create order
export async function createOrder(shippingDetails) {
  const user = auth.currentUser;
  if (!user) throw new Error('User not authenticated');

  const cart = getCart();
  if (cart.length === 0) throw new Error('Cart is empty');

  const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  try {
    // First, reduce stock for all items in the cart
    for (const item of cart) {
      const productRef = doc(db, 'products', item.id);
      const productDoc = await getDocs(query(collection(db, 'products'), where('__name__', '==', item.id)));

      if (!productDoc.empty) {
        const currentProduct = productDoc.docs[0].data();
        const currentStock = currentProduct.stock || 0;
        const newStock = Math.max(0, currentStock - item.quantity);

        // Update the stock
        await updateDoc(doc(db, 'products', item.id), {
          stock: newStock
        });

        console.log(`Stock updated for ${item.name}: ${currentStock} -> ${newStock}`);
      }
    }

    // Then create the order
    const docRef = await addDoc(collection(db, 'orders'), {
      userId: user.uid,
      items: cart,
      totalPrice: totalPrice,
      status: 'pending',
      shipping: shippingDetails,
      createdAt: serverTimestamp()
    });

    console.log('Order created successfully:', docRef.id);

    // Clear cart after order
    clearCart();
    await clearCartFirestore();

    return docRef.id;
  } catch (error) {
    console.error('Error creating order:', error);
    throw new Error('Error creating order: ' + error.message);
  }
}

// Get user's orders
export async function getUserOrders() {
  const user = auth.currentUser;
  if (!user) {
    console.log('No user logged in');
    return [];
  }

  try {
    console.log('Fetching orders for user:', user.uid);
    const querySnapshot = await getDocs(
      query(collection(db, 'orders'), where('userId', '==', user.uid))
    );

    console.log('Found orders:', querySnapshot.size);

    const orders = [];
    querySnapshot.forEach(doc => {
      const orderData = { id: doc.id, ...doc.data() };
      console.log('Order:', orderData);
      orders.push(orderData);
    });

    // Sort by date descending (newest first)
    return orders.sort((a, b) => {
      const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
      const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
      return timeB - timeA;
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    return [];
  }
}

// Get single order
export async function getOrder(orderId) {
  try {
    const querySnapshot = await getDocs(
      query(collection(db, 'orders'), where('__name__', '==', orderId))
    );

    if (!querySnapshot.empty) {
      return { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() };
    }
    return null;
  } catch (error) {
    console.error('Error fetching order:', error);
    return null;
  }
}

// Update order status (admin only)
export async function updateOrderStatus(orderId, status) {
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: status
    });
  } catch (error) {
    console.error('Error updating order:', error);
  }
}