// js/reviews.js - Review Management
import { db, auth } from './config.js';
import { collection, addDoc, query, where, getDocs, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.0.0/firebase-firestore.js";

// Add review to order
export async function addReview(orderId, rating, comment) {
  const user = auth.currentUser;
  if (!user) throw new Error('User not authenticated');
  
  if (rating < 1 || rating > 5) throw new Error('Rating must be between 1 and 5');
  
  try {
    const docRef = await addDoc(collection(db, 'reviews'), {
      orderId: orderId,
      userId: user.uid,
      rating: rating,
      comment: comment,
      createdAt: serverTimestamp()
    });
    
    return docRef.id;
  } catch (error) {
    throw new Error('Error adding review: ' + error.message);
  }
}

// Get reviews for order
export async function getOrderReviews(orderId) {
  try {
    const querySnapshot = await getDocs(
      query(collection(db, 'reviews'), where('orderId', '==', orderId))
    );
    
    const reviews = [];
    querySnapshot.forEach(doc => {
      reviews.push({ id: doc.id, ...doc.data() });
    });
    
    return reviews;
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return [];
  }
}

// Get all reviews by user
export async function getUserReviews() {
  const user = auth.currentUser;
  if (!user) return [];
  
  try {
    const querySnapshot = await getDocs(
      query(collection(db, 'reviews'), where('userId', '==', user.uid))
    );
    
    const reviews = [];
    querySnapshot.forEach(doc => {
      reviews.push({ id: doc.id, ...doc.data() });
    });
    
    return reviews;
  } catch (error) {
    console.error('Error fetching user reviews:', error);
    return [];
  }
}

// Get average rating for order
export async function getAverageRating(orderId) {
  const reviews = await getOrderReviews(orderId);
  if (reviews.length === 0) return 0;
  
  const sum = reviews.reduce((total, review) => total + review.rating, 0);
  return (sum / reviews.length).toFixed(1);
}
