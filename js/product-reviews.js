// js/product-reviews.js - Product Reviews Management
import { db } from './config.js';
import {
    collection,
    addDoc,
    getDocs,
    query,
    where,
    orderBy,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.0.0/firebase-firestore.js";
import { getCurrentUser } from './auth.js';

// Add a product review
export async function addProductReview(productId, reviewData) {
    try {
        const user = getCurrentUser();
        if (!user) throw new Error('User not authenticated');

        // Check if user already reviewed this product
        const existingReview = await getUserReview(productId, user.uid);
        if (existingReview) {
            throw new Error('You have already reviewed this product');
        }

        const reviewsRef = collection(db, 'productReviews');

        const newReview = {
            productId,
            userId: user.uid,
            userName: user.email.split('@')[0], // Use email username
            rating: reviewData.rating,
            comment: reviewData.comment,
            createdAt: serverTimestamp()
        };

        const docRef = await addDoc(reviewsRef, newReview);
        console.log('Review added with ID:', docRef.id);
        return docRef.id;
    } catch (error) {
        console.error('Error adding review:', error);
        throw error;
    }
}

// Get all reviews for a product
export async function getProductReviews(productId) {
    try {
        const reviewsRef = collection(db, 'productReviews');
        const q = query(
            reviewsRef,
            where('productId', '==', productId)
        );

        const querySnapshot = await getDocs(q);

        const reviews = [];
        querySnapshot.forEach(doc => {
            reviews.push({ id: doc.id, ...doc.data() });
        });

        // Sort by createdAt in JavaScript instead of Firestore
        reviews.sort((a, b) => {
            if (!a.createdAt || !b.createdAt) return 0;
            return b.createdAt.seconds - a.createdAt.seconds;
        });

        console.log('Loaded reviews for product:', productId, reviews);
        return reviews;
    } catch (error) {
        console.error('Error fetching reviews:', error);
        return [];
    }
}

// Check if user already reviewed a product
export async function getUserReview(productId, userId) {
    try {
        const reviewsRef = collection(db, 'productReviews');
        const q = query(
            reviewsRef,
            where('productId', '==', productId),
            where('userId', '==', userId)
        );

        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
            const doc = querySnapshot.docs[0];
            return { id: doc.id, ...doc.data() };
        }

        return null;
    } catch (error) {
        console.error('Error checking user review:', error);
        return null;
    }
}

// Calculate average rating for a product
export async function getAverageRating(productId) {
    try {
        const reviews = await getProductReviews(productId);

        if (reviews.length === 0) {
            return { average: 0, count: 0 };
        }

        const total = reviews.reduce((sum, review) => sum + review.rating, 0);
        const average = total / reviews.length;

        return {
            average: Math.round(average * 10) / 10, // Round to 1 decimal
            count: reviews.length
        };
    } catch (error) {
        console.error('Error calculating average rating:', error);
        return { average: 0, count: 0 };
    }
}
