import { 
  ref, 
  uploadBytes, 
  getDownloadURL 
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
  getDoc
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

  try {
    const snapshot = await uploadBytes(storageRef, file);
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

export const updateOrderStatus = async (userId, orderDocId, newStatus, progress) => {
  if (!userId || !orderDocId) {
    throw new Error('User ID and Order Doc ID are required');
  }

  try {
    const orderRef = doc(db, 'users', userId, 'orders', orderDocId);
    await updateDoc(orderRef, {
      status: newStatus,
      progress: progress,
      updatedAt: serverTimestamp()
    });

    return { success: true };
  } catch (error) {
    console.error('Error updating order status:', error);
    throw error;
  }
};

import { updateDoc } from 'firebase/firestore';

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

export const calculatePrice = (paperSize, colorOrBW, numberOfPages, numberOfCopies) => {
  const prices = {
    A4: { Color: 10, 'Black & White': 2 },
    A3: { Color: 20, 'Black & White': 5 },
    A2: { Color: 40, 'Black & White': 10 }
  };

  const pricePerPage = prices[paperSize]?.[colorOrBW] || 0;
  const total = pricePerPage * numberOfPages * numberOfCopies;
  
  return total;
};
