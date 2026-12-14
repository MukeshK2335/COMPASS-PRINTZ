import { 
  ref, 
  uploadBytes, 
  getDownloadURL,
  deleteObject
} from 'firebase/storage';
import { 
  collection, 
  doc, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  serverTimestamp,
  getDoc,
  updateDoc,
  deleteDoc
} from 'firebase/firestore';
import { storage, db } from './firebase';

export const generateOrderId = () => {
  const timestamp = Date.now().toString(36);
  const randomStr = Math.random().toString(36).substring(2, 8);
  return `ORD-${timestamp}-${randomStr}`.toUpperCase();
};

export const uploadFile = async (file, uid, orderId) => {
  if (!file) {
    throw new Error('No file provided for upload');
  }

  if (!uid) {
    throw new Error('User ID is required for file upload');
  }

  if (!orderId) {
    throw new Error('Order ID is required for file upload');
  }

  const fileExtension = file.name.split('.').pop();
  const filePath = `orders/${uid}/${orderId}/${file.name}`;
  const storageRef = ref(storage, filePath);

  // Set metadata to force download
  const metadata = {
    contentDisposition: `attachment; filename="${file.name}"`,
    contentType: file.type
  };

  try {
    const snapshot = await uploadBytes(storageRef, file, metadata);
    const downloadURL = await getDownloadURL(snapshot.ref);
    
    return {
      success: true,
      fileURL: downloadURL,
      filePath: filePath,
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type
    };
  } catch (error) {
    console.error('Error uploading file:', error);
    throw error;
  }
};

export const createOrder = async (orderData) => {
  const { 
    uid, 
    colorOrBW, 
    paperSize, 
    numberOfPages, 
    numberOfCopies, 
    price, 
    file, 
    fileName 
  } = orderData;

  if (!uid) {
    throw new Error('User ID is required to create an order');
  }

  if (!colorOrBW || !paperSize || !numberOfPages || !numberOfCopies) {
    throw new Error('Missing required order details');
  }

  const orderId = generateOrderId();

  let fileURL = null;
  let filePath = null;

  if (file) {
    try {
      const uploadResult = await uploadFile(file, uid, orderId);
      fileURL = uploadResult.fileURL;
      filePath = uploadResult.filePath;
    } catch (error) {
      console.error('File upload failed:', error);
      throw new Error('Failed to upload file. Order not created.');
    }
  }

  const orderDoc = {
    orderId,
    userId: uid,
    colorOrBW,
    paperSize,
    numberOfPages: parseInt(numberOfPages),
    numberOfCopies: parseInt(numberOfCopies),
    price: parseFloat(price),
    fileName: fileName || (file ? file.name : null),
    fileURL,
    filePath,
    status: 'Pending',
    progress: 0,
    address: orderData.address || '',
    phone: orderData.phone || '',
    paymentStatus: 'Pending',
    paymentMethod: null,
    paymentTransactionId: null,
    isBulkOrder: false,
    bulkOrderId: null,
    createdAt: serverTimestamp()
  };

  try {
    const ordersRef = collection(db, 'users', uid, 'orders');
    const docRef = await addDoc(ordersRef, orderDoc);
    
    return {
      success: true,
      orderId,
      docId: docRef.id,
      ...orderDoc
    };
  } catch (error) {
    console.error('Error creating order:', error);
    throw error;
  }
};

export const getUserOrders = async (uid) => {
  if (!uid) {
    throw new Error('User ID is required to fetch orders');
  }

  try {
    const ordersRef = collection(db, 'users', uid, 'orders');
    const q = query(ordersRef, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);

    const orders = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      orders.push({
        id: data.orderId || doc.id,
        docId: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate?.() || new Date()
      });
    });

    return {
      success: true,
      orders,
      count: orders.length
    };
  } catch (error) {
    console.error('Error fetching user orders:', error);
    throw error;
  }
};

export const getAllOrders = async () => {
  try {
    const allOrders = [];
    
    const usersRef = collection(db, 'users');
    const usersSnapshot = await getDocs(usersRef);

    for (const userDoc of usersSnapshot.docs) {
      const uid = userDoc.id;
      const ordersRef = collection(db, 'users', uid, 'orders');
      const ordersQuery = query(ordersRef, orderBy('createdAt', 'desc'));
      const ordersSnapshot = await getDocs(ordersQuery);

      ordersSnapshot.forEach((orderDoc) => {
        const data = orderDoc.data();
        allOrders.push({
          id: data.orderId || orderDoc.id,
          docId: orderDoc.id,
          userId: uid,
          userEmail: userDoc.data().email || 'Unknown',
          userName: userDoc.data().displayName || userDoc.data().email || 'Unknown',
          ...data,
          createdAt: data.createdAt?.toDate?.() || new Date()
        });
      });
    }

    allOrders.sort((a, b) => b.createdAt - a.createdAt);

    return {
      success: true,
      orders: allOrders,
      count: allOrders.length
    };
  } catch (error) {
    console.error('Error fetching all orders:', error);
    throw error;
  }
};

// --- Cart Services ---

export const addToCart = async (cartItem) => {
  const { 
    uid, 
    colorOrBW, 
    paperSize, 
    numberOfPages, 
    numberOfCopies, 
    price, 
    file, 
    fileName 
  } = cartItem;

  if (!uid) throw new Error('User ID is required');
  
  // We need to upload the file to storage first, just like in createOrder
  // But we use a 'cart' folder instead of 'orders'
  const cartId = `CART-${Date.now().toString(36)}`.toUpperCase();
  
  let fileURL = null;
  let filePath = null;

  if (file) {
    const storagePath = `cart/${uid}/${cartId}/${file.name}`;
    const storageRef = ref(storage, storagePath);
    const metadata = {
      contentDisposition: `attachment; filename="${file.name}"`,
      contentType: file.type
    };

    const snapshot = await uploadBytes(storageRef, file, metadata);
    fileURL = await getDownloadURL(snapshot.ref);
    filePath = storagePath;
  }

  const cartDoc = {
    cartId,
    colorOrBW,
    paperSize,
    numberOfPages: parseInt(numberOfPages),
    numberOfCopies: parseInt(numberOfCopies),
    price: parseFloat(price),
    fileName: fileName || (file ? file.name : null),
    fileURL,
    filePath,
    createdAt: serverTimestamp()
  };

  try {
    const cartRef = collection(db, 'users', uid, 'cart');
    const docRef = await addDoc(cartRef, cartDoc);
    return { success: true, docId: docRef.id, ...cartDoc };
  } catch (error) {
    console.error('Error adding to cart:', error);
    throw error;
  }
};

export const getCart = async (uid) => {
  if (!uid) throw new Error('User ID is required');

  try {
    const cartRef = collection(db, 'users', uid, 'cart');
    const q = query(cartRef, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);

    const cartItems = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      cartItems.push({
        docId: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate?.() || new Date()
      });
    });

    return { success: true, items: cartItems, count: cartItems.length };
  } catch (error) {
    console.error('Error fetching cart:', error);
    throw error;
  }
};

export const removeFromCart = async (uid, docId) => {
  if (!uid || !docId) throw new Error('User ID and Document ID are required');

  try {
    const docRef = doc(db, 'users', uid, 'cart', docId);
    await deleteDoc(docRef);
    return { success: true };
  } catch (error) {
    console.error('Error removing from cart:', error);
    throw error;
  }
};

export const clearCart = async (uid) => {
  if (!uid) throw new Error('User ID is required');

  try {
    const cartRef = collection(db, 'users', uid, 'cart');
    const querySnapshot = await getDocs(cartRef);
    
    const deletePromises = querySnapshot.docs.map(doc => deleteDoc(doc.ref));
    await Promise.all(deletePromises);
    
    return { success: true };
  } catch (error) {
    console.error('Error clearing cart:', error);
    throw error;
  }
};

export const checkoutCart = async (uid, address, phone) => {
  if (!uid) throw new Error('User ID is required');

  try {
    const { items } = await getCart(uid);
    if (items.length === 0) throw new Error('Cart is empty');

    const bulkOrderId = `BULK-${Date.now().toString(36)}`.toUpperCase();
    const orderPromises = items.map(async (item) => {
      const orderId = generateOrderId();
      
      // We need to move the file from 'cart' storage to 'orders' storage?
      // Actually, we can just reuse the fileURL and filePath from the cart item
      // to avoid re-uploading, but usually it's cleaner to have it in the orders path.
      // For simplicity, let's just reuse the existing fileURL/filePath but label it.

      const orderDoc = {
        orderId,
        bulkOrderId,
        userId: uid,
        colorOrBW: item.colorOrBW,
        paperSize: item.paperSize,
        numberOfPages: item.numberOfPages,
        numberOfCopies: item.numberOfCopies,
        price: item.price,
        fileName: item.fileName,
        fileURL: item.fileURL,
        filePath: item.filePath,
        status: 'Pending',
        progress: 0,
        address,
        phone,
        paymentStatus: 'Pending',
        paymentMethod: null,
        paymentTransactionId: null,
        isBulkOrder: true,
        createdAt: serverTimestamp()
      };

      const ordersRef = collection(db, 'users', uid, 'orders');
      return addDoc(ordersRef, orderDoc);
    });

    await Promise.all(orderPromises);
    await clearCart(uid);
    
    return { success: true, bulkOrderId };
  } catch (error) {
    console.error('Error during checkout:', error);
    throw error;
  }
};

export const updateOrderStatus = async (userId, orderDocId, newStatus, progress, deliveryInfo = {}) => {
  if (!userId || !orderDocId) {
    throw new Error('User ID and Order Doc ID are required');
  }

  try {
    const orderRef = doc(db, 'users', userId, 'orders', orderDocId);
    const updateData = {
      status: newStatus,
      progress: progress,
      updatedAt: serverTimestamp(),
      ...deliveryInfo
    };
    
    await updateDoc(orderRef, updateData);

    return { success: true };
  } catch (error) {
    console.error('Error updating order status:', error);
    throw error;
  }
};

export const updateOrderPayment = async (userId, orderDocId, paymentData) => {
  if (!userId || !orderDocId) {
    throw new Error('User ID and Order Doc ID are required');
  }

  try {
    const orderRef = doc(db, 'users', userId, 'orders', orderDocId);
    const updateData = {
      ...paymentData,
      updatedAt: serverTimestamp()
    };
    
    await updateDoc(orderRef, updateData);
    return { success: true };
  } catch (error) {
    console.error('Error updating order payment:', error);
    throw error;
  }
};

export const updateBulkOrderPayment = async (userId, bulkOrderId, paymentData) => {
  if (!userId || !bulkOrderId) {
    throw new Error('User ID and Bulk Order ID are required');
  }

  try {
    const ordersRef = collection(db, 'users', userId, 'orders');
    const q = query(ordersRef, where('bulkOrderId', '==', bulkOrderId));
    const querySnapshot = await getDocs(q);

    const updatePromises = querySnapshot.docs.map(doc => 
      updateDoc(doc.ref, {
        ...paymentData,
        updatedAt: serverTimestamp()
      })
    );

    await Promise.all(updatePromises);
    return { success: true, count: querySnapshot.size };
  } catch (error) {
    console.error('Error updating bulk order payment:', error);
    throw error;
  }
};

export const validateOrderInput = (orderData) => {
  const errors = [];

  if (!orderData.uid) {
    errors.push('User must be logged in to place an order');
  }

  if (!orderData.colorOrBW) {
    errors.push('Print type (Color or Black & White) is required');
  }

  if (!orderData.paperSize) {
    errors.push('Paper size is required');
  }

  if (!orderData.numberOfPages || orderData.numberOfPages < 1) {
    errors.push('Number of pages must be at least 1');
  }

  if (!orderData.numberOfCopies || orderData.numberOfCopies < 1) {
    errors.push('Number of copies must be at least 1');
  }

  if (orderData.price === undefined || orderData.price < 0) {
    errors.push('Invalid price');
  }

  if (!orderData.fileName && !orderData.file) {
    errors.push('A file must be uploaded');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

export const getAllUsers = async () => {
  try {
    const usersRef = collection(db, 'users');
    const querySnapshot = await getDocs(usersRef);

    const users = [];
    for (const userDoc of querySnapshot.docs) {
      const data = userDoc.data();
      const uid = userDoc.id;
      
      // Get stats for this user
      const ordersRef = collection(db, 'users', uid, 'orders');
      const ordersSnapshot = await getDocs(ordersRef);
      
      let totalSpent = 0;
      ordersSnapshot.forEach(order => {
        totalSpent += (order.data().price || 0);
      });

      users.push({
        uid,
        ...data,
        totalOrders: ordersSnapshot.size,
        totalSpent,
        createdAt: data.createdAt?.toDate?.() || data.createdAt || new Date()
      });
    }

    return {
      success: true,
      users,
      count: users.length
    };
  } catch (error) {
    console.error('Error fetching all users:', error);
    throw error;
  }
};

export const deleteUserAccount = async (uid) => {
  if (!uid) throw new Error('User ID is required');
  try {
    // 1. Delete user document
    const userRef = doc(db, 'users', uid);
    await deleteDoc(userRef);

    // Note: This only deletes the Firestore profile. 
    // To delete the Auth account, it must be done from Firebase Console 
    // or via a Cloud Function (Admin SDK) for security reasons.
    
    return { success: true };
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
};

export const DEFAULT_PRICING = {
  A4: { Color: 10, 'Black & White': 2 },
  A3: { Color: 20, 'Black & White': 5 },
  A2: { Color: 40, 'Black & White': 10 }
};

export const SUPPORTED_PAPER_SIZES = ['A4', 'A3', 'A2'];
export const SUPPORTED_PRINT_TYPES = ['Black & White', 'Color'];

export const getPricingConfig = async () => {
  try {
    const docRef = doc(db, 'system', 'pricing');
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const data = snap.data();
      const merged = { ...DEFAULT_PRICING };
      for (const size of SUPPORTED_PAPER_SIZES) {
        if (data && data[size]) {
          merged[size] = {
            ...DEFAULT_PRICING[size],
            ...data[size]
          };
        }
      }
      return { success: true, pricing: merged, fromFirestore: true };
    } else {
      const setRef = doc(db, 'system', 'pricing');
      const writeData = { ...DEFAULT_PRICING };
      writeData.updatedAt = serverTimestamp();
      try {
        const { setDoc } = await import('firebase/firestore');
        await setDoc(setRef, writeData);
      } catch (e) {
        console.warn('[getPricingConfig] seed setDoc failed, returning defaults anyway:', e.message || e);
      }
      return { success: true, pricing: DEFAULT_PRICING, fromFirestore: false, seeded: true };
    }
  } catch (error) {
    console.error('[getPricingConfig] error, returning defaults:', error);
    return { success: false, pricing: DEFAULT_PRICING, fromFirestore: false, error: error.message || String(error) };
  }
};

export const updatePricingConfig = async (newPricing) => {
  if (!newPricing || typeof newPricing !== 'object') {
    throw new Error('Pricing config is required');
  }

  for (const size of SUPPORTED_PAPER_SIZES) {
    for (const type of SUPPORTED_PRINT_TYPES) {
      const v = newPricing?.[size]?.[type];
      if (v === undefined || v === null || Number.isNaN(Number(v))) {
        throw new Error(`Missing or invalid price for ${size} / ${type}`);
      }
      if (Number(v) < 0) {
        throw new Error(`Price for ${size} / ${type} cannot be negative`);
      }
    }
  }

  try {
    const docRef = doc(db, 'system', 'pricing');
    const payload = {
      A4: {
        Color: Number(newPricing.A4.Color),
        'Black & White': Number(newPricing.A4['Black & White'])
      },
      A3: {
        Color: Number(newPricing.A3.Color),
        'Black & White': Number(newPricing.A3['Black & White'])
      },
      A2: {
        Color: Number(newPricing.A2.Color),
        'Black & White': Number(newPricing.A2['Black & White'])
      },
      updatedAt: serverTimestamp()
    };
    const { setDoc } = await import('firebase/firestore');
    await setDoc(docRef, payload);
    return { success: true, pricing: payload };
  } catch (error) {
    console.error('[updatePricingConfig] error:', error);
    throw error;
  }
};

export const calculatePrice = (paperSize, colorOrBW, numberOfPages, numberOfCopies, pricingConfig) => {
  const prices = pricingConfig || DEFAULT_PRICING;
  const pricePerPage = prices[paperSize]?.[colorOrBW] ?? 0;
  const total = pricePerPage * (Number(numberOfPages) || 0) * (Number(numberOfCopies) || 0);
  return total;
};

export const deleteFileFromStorage = async (filePath) => {
  if (!filePath) {
    throw new Error('File path is required for deletion');
  }

  try {
    const storageRef = ref(storage, filePath);
    await deleteObject(storageRef);
    return { success: true };
  } catch (error) {
    console.error('Error deleting file from storage:', error);
    throw error;
  }
};

export const deleteOrderRecord = async (uid, docId) => {
  if (!uid || !docId) {
    throw new Error('User ID and Document ID are required to delete an order record');
  }

  try {
    const orderRef = doc(db, 'users', uid, 'orders', docId);
    await deleteDoc(orderRef);
    return { success: true };
  } catch (error) {
    console.error('Error deleting order record from Firestore:', error);
    throw error;
  }
};

export const hideOrderFromRepository = async (uid, docId) => {
  if (!uid || !docId) {
    throw new Error('User ID and Document ID are required to hide an order record');
  }

  try {
    const orderRef = doc(db, 'users', uid, 'orders', docId);
    await updateDoc(orderRef, {
      hiddenInRepository: true,
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error hiding order record in Firestore:', error);
    throw error;
  }
};
