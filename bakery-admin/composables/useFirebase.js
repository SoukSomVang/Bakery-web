import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot
} from 'firebase/firestore'
import {
  ref as storageRef,
  uploadBytes,
  getDownloadURL,
  deleteObject
} from 'firebase/storage'
import { sortByCreatedAtDesc } from '../../shared-configs/sort-utils.js'

const getFirebaseInstances = () => {
  // Use client-side Firebase initialization
  const { db, auth, storage } = useClientFirebase()

  return {
    db: db,
    auth: auth,
    storage: storage
  }
}

export const useFirebase = () => {
  // Get Firebase instances
  const { db, auth, storage } = getFirebaseInstances()

  // Audit trail: who made each change (M3). Rules check isAdmin() only.
  const currentEmail = () => auth?.currentUser?.email || null

  if (!db) {
    console.error('❌ Firebase Database is not initialized in useFirebase')
    console.error('Please check the Firebase configuration')
    console.error('This might indicate that Firestore is not enabled in your Firebase project.')
    console.error('Please visit: https://console.firebase.google.com/project/bakery-house-bf7a5/firestore')
  }

  const $db = db
  const $storage = storage

  // Bakery Items CRUD
  const getBakeryItems = async () => {
    try {
      if (!$db) {
        throw new Error('Firebase Database is not initialized. Please check your Firebase configuration.')
      }
      const querySnapshot = await getDocs(collection($db, 'bakeryItems'))
      return sortByCreatedAtDesc(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })))
    } catch (error) {
      console.error('Error getting bakery items:', error)
      throw error
    }
  }

  const getBakeryItemsByType = async (type) => {
    try {
      const q = query(collection($db, 'bakeryItems'), where('type', '==', type))
      const querySnapshot = await getDocs(q)
      return sortByCreatedAtDesc(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })))
    } catch (error) {
      console.error('Error getting bakery items by type:', error)
      throw error
    }
  }

  const addBakeryItem = async (item) => {
    try {
      if (!$db) {
        const errorMessage = 'Firebase Database is not initialized. Please check your Firebase configuration.'
        console.error('❌', errorMessage)
        console.error('This usually means Firestore is not enabled in your Firebase project.')
        console.error('Please visit: https://console.firebase.google.com/project/bakery-house-bf7a5/firestore')
        console.error('And click "Create database" if you haven\'t already.')
        throw new Error(errorMessage)
      }
      const docRef = await addDoc(collection($db, 'bakeryItems'), {
        ...item,
        createdAt: new Date(),
        createdBy: currentEmail(),
        updatedAt: new Date(),
        updatedBy: currentEmail()
      })
      return docRef.id
    } catch (error) {
      console.error('❌ Error adding bakery item:', error)
      if (error.code === 'permission-denied') {
        console.error('Permission denied. Check your Firestore security rules.')
      } else if (error.code === 'unavailable') {
        console.error('Firestore is unavailable. Check your internet connection.')
      }
      throw error
    }
  }

  const updateBakeryItem = async (id, item) => {
    try {
      const docRef = doc($db, 'bakeryItems', id)
      await updateDoc(docRef, {
        ...item,
        updatedAt: new Date(),
        updatedBy: currentEmail()
      })
    } catch (error) {
      console.error('Error updating bakery item:', error)
      throw error
    }
  }

  const deleteBakeryItem = async (id) => {
    try {
      await deleteDoc(doc($db, 'bakeryItems', id))
    } catch (error) {
      console.error('Error deleting bakery item:', error)
      throw error
    }
  }

  // Storage Data CRUD
  const getStorageData = async () => {
    try {
      const querySnapshot = await getDocs(collection($db, 'storageData'))
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
    } catch (error) {
      console.error('Error getting storage data:', error)
      throw error
    }
  }

  const addStorageData = async (data) => {
    try {
      const docRef = await addDoc(collection($db, 'storageData'), {
        ...data,
        createdAt: new Date(),
        createdBy: currentEmail(),
        updatedAt: new Date(),
        updatedBy: currentEmail()
      })
      return docRef.id
    } catch (error) {
      console.error('Error adding storage data:', error)
      throw error
    }
  }

  const updateStorageData = async (id, data) => {
    try {
      const docRef = doc($db, 'storageData', id)
      await updateDoc(docRef, {
        ...data,
        updatedAt: new Date(),
        updatedBy: currentEmail()
      })
    } catch (error) {
      console.error('Error updating storage data:', error)
      throw error
    }
  }

  const deleteStorageData = async (id) => {
    try {
      await deleteDoc(doc($db, 'storageData', id))
    } catch (error) {
      console.error('Error deleting storage data:', error)
      throw error
    }
  }

  // Branches CRUD
  const getBranches = async () => {
    try {
      const querySnapshot = await getDocs(collection($db, 'branches'))
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
    } catch (error) {
      console.error('Error getting branches:', error)
      throw error
    }
  }

  const addBranch = async (branch) => {
    try {
      const docRef = await addDoc(collection($db, 'branches'), {
        ...branch,
        createdAt: new Date(),
        createdBy: currentEmail(),
        updatedAt: new Date(),
        updatedBy: currentEmail()
      })
      return docRef.id
    } catch (error) {
      console.error('Error adding branch:', error)
      throw error
    }
  }

  const updateBranch = async (id, branch) => {
    try {
      const docRef = doc($db, 'branches', id)
      await updateDoc(docRef, {
        ...branch,
        updatedAt: new Date(),
        updatedBy: currentEmail()
      })
    } catch (error) {
      console.error('Error updating branch:', error)
      throw error
    }
  }

  const deleteBranch = async (id) => {
    try {
      await deleteDoc(doc($db, 'branches', id))
    } catch (error) {
      console.error('Error deleting branch:', error)
      throw error
    }
  }

  // Bakeries CRUD
  const getBakeries = async () => {
    try {
      const querySnapshot = await getDocs(collection($db, 'bakeries'))
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
    } catch (error) {
      console.error('Error getting bakeries:', error)
      throw error
    }
  }

  const getBakeryById = async (id) => {
    try {
      const docRef = doc($db, 'bakeries', id)
      const docSnap = await getDoc(docRef)
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() }
      } else {
        throw new Error('Bakery not found')
      }
    } catch (error) {
      console.error('Error getting bakery:', error)
      throw error
    }
  }

  const addBakery = async (bakery) => {
    try {
      const docRef = await addDoc(collection($db, 'bakeries'), {
        ...bakery,
        createdAt: new Date(),
        createdBy: currentEmail(),
        updatedAt: new Date(),
        updatedBy: currentEmail()
      })
      return docRef.id
    } catch (error) {
      console.error('Error adding bakery:', error)
      throw error
    }
  }

  const updateBakery = async (id, bakery) => {
    try {
      const docRef = doc($db, 'bakeries', id)
      await updateDoc(docRef, {
        ...bakery,
        updatedAt: new Date(),
        updatedBy: currentEmail()
      })
    } catch (error) {
      console.error('Error updating bakery:', error)
      throw error
    }
  }

  const deleteBakery = async (id) => {
    try {
      await deleteDoc(doc($db, 'bakeries', id))
    } catch (error) {
      console.error('Error deleting bakery:', error)
      throw error
    }
  }

  // File Upload
  const uploadImage = async (file, path) => {
    try {
      // Check if storage is available
      if (!$storage) {
        console.warn('Firebase Storage is not initialized. Skipping image upload.')
        // Return a placeholder URL or null - this allows the form to work without storage
        return 'https://via.placeholder.com/400x300?text=Image+Not+Uploaded'
      }

      // Check if file is valid
      if (!file) {
        throw new Error('No file provided for upload.')
      }

      // Create storage reference
      const imageRef = storageRef($storage, `images/${path}/${file.name}`)

      // Upload file
      const snapshot = await uploadBytes(imageRef, file)

      // Get download URL
      const downloadURL = await getDownloadURL(snapshot.ref)
      return downloadURL
    } catch (error) {
      console.error('Error uploading image:', error)
      // If storage fails, return placeholder instead of throwing error
      console.warn('Image upload failed, using placeholder image.')
      return 'https://via.placeholder.com/400x300?text=Upload+Failed'
    }
  }

  const deleteImage = async (url) => {
    try {
      const imageRef = storageRef($storage, url)
      await deleteObject(imageRef)
    } catch (error) {
      console.error('Error deleting image:', error)
      throw error
    }
  }

  // Bakery Types CRUD
  const getBakeryTypes = async () => {
    try {
      if (!$db) {
        throw new Error('Firebase Database is not initialized. Please check your Firebase configuration.')
      }
      const querySnapshot = await getDocs(collection($db, 'bakeryTypes'))
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
    } catch (error) {
      console.error('Error getting bakery types:', error)
      throw error
    }
  }

  const addBakeryType = async (type) => {
    try {
      if (!$db) {
        throw new Error('Firebase Database is not initialized. Please check your Firebase configuration.')
      }
      const docRef = await addDoc(collection($db, 'bakeryTypes'), {
        ...type,
        createdAt: new Date(),
        createdBy: currentEmail(),
        updatedAt: new Date(),
        updatedBy: currentEmail()
      })
      return docRef.id
    } catch (error) {
      console.error('❌ Error adding bakery type:', error)
      throw error
    }
  }

  const updateBakeryType = async (id, type) => {
    try {
      const docRef = doc($db, 'bakeryTypes', id)
      await updateDoc(docRef, {
        ...type,
        updatedAt: new Date(),
        updatedBy: currentEmail()
      })
    } catch (error) {
      console.error('Error updating bakery type:', error)
      throw error
    }
  }

  const deleteBakeryType = async (id) => {
    try {
      await deleteDoc(doc($db, 'bakeryTypes', id))
    } catch (error) {
      console.error('Error deleting bakery type:', error)
      throw error
    }
  }

  // News CRUD
  const getNews = async () => {
    try {
      if (!$db) {
        throw new Error('Firebase Database is not initialized. Please check your Firebase configuration.')
      }
      const q = query(collection($db, 'news'), orderBy('createdAt', 'desc'))
      const querySnapshot = await getDocs(q)
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
    } catch (error) {
      console.error('Error getting news:', error)
      throw error
    }
  }

  const getNewsById = async (id) => {
    try {
      const docRef = doc($db, 'news', id)
      const docSnap = await getDoc(docRef)
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() }
      } else {
        throw new Error('News not found')
      }
    } catch (error) {
      console.error('Error getting news:', error)
      throw error
    }
  }

  const addNews = async (news) => {
    try {
      if (!$db) {
        throw new Error('Firebase Database is not initialized. Please check your Firebase configuration.')
      }
      const docRef = await addDoc(collection($db, 'news'), {
        ...news,
        createdAt: new Date(),
        createdBy: currentEmail(),
        updatedAt: new Date(),
        updatedBy: currentEmail(),
        publishedAt: news.isPublished ? new Date() : null
      })
      return docRef.id
    } catch (error) {
      console.error('❌ Error adding news:', error)
      throw error
    }
  }

  const updateNews = async (id, news) => {
    try {
      const docRef = doc($db, 'news', id)
      const updateData = {
        ...news,
        updatedAt: new Date(),
        updatedBy: currentEmail()
      }

      // Update publishedAt if status changed to published
      if (news.isPublished && !news.publishedAt) {
        updateData.publishedAt = new Date()
      }

      await updateDoc(docRef, updateData)
    } catch (error) {
      console.error('Error updating news:', error)
      throw error
    }
  }

  const deleteNews = async (id) => {
    try {
      await deleteDoc(doc($db, 'news', id))
    } catch (error) {
      console.error('Error deleting news:', error)
      throw error
    }
  }

  // Upload multiple images
  const uploadMultipleImages = async (files, path) => {
    try {
      if (!$storage) {
        console.warn('Firebase Storage is not initialized. Skipping image upload.')
        return []
      }

      if (!files || files.length === 0) {
        return []
      }

      const uploadPromises = Array.from(files).map(async (file) => {
        const imageRef = storageRef($storage, `images/${path}/${Date.now()}_${file.name}`)
        const snapshot = await uploadBytes(imageRef, file)
        return await getDownloadURL(snapshot.ref)
      })

      return await Promise.all(uploadPromises)
    } catch (error) {
      console.error('Error uploading multiple images:', error)
      throw error
    }
  }

  return {
    // Bakery Items
    getBakeryItems,
    getBakeryItemsByType,
    addBakeryItem,
    updateBakeryItem,
    deleteBakeryItem,

    // Storage Data
    getStorageData,
    addStorageData,
    updateStorageData,
    deleteStorageData,

    // Branches
    getBranches,
    addBranch,
    updateBranch,
    deleteBranch,

    // Bakeries
    getBakeries,
    getBakeryById,
    addBakery,
    updateBakery,
    deleteBakery,

    // File Management
    uploadImage,
    deleteImage,
    uploadMultipleImages,

    // Bakery Types
    getBakeryTypes,
    addBakeryType,
    updateBakeryType,
    deleteBakeryType,

    // News
    getNews,
    getNewsById,
    addNews,
    updateNews,
    deleteNews
  }
}