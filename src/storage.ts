
import dayjs from 'dayjs'
import { User, ContentType } from './types'
import { database, storage } from './firebase'
import { ref, set, get, remove } from 'firebase/database'
import { ref as storageRef, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage'

export type { User }

// Firebase paths
const USERS_PATH = 'users'

// Local storage keys for auth (keeping auth local for simplicity)
const AUTH_KEY = 'wearlink:auth'

// File upload to Firebase Storage
export async function uploadFile(file: File, userId: string, fileType: 'image' | 'video'): Promise<string> {
  const timestamp = Date.now()
  const fileName = `${userId}_${timestamp}_${file.name}`
  const fileRef = storageRef(storage, `${userId}/${fileType}s/${fileName}`)
  
  const snapshot = await uploadBytes(fileRef, file)
  const downloadURL = await getDownloadURL(snapshot.ref)
  return downloadURL
}

// Delete file from Firebase Storage
export async function deleteFile(url: string) {
  try {
    const fileRef = storageRef(storage, url)
    await deleteObject(fileRef)
  } catch (error) {
    console.error('Error deleting file:', error)
  }
}

// User management functions
export async function saveUser(userData: User) {
  const userRef = ref(database, `${USERS_PATH}/${userData.id}`)
  await set(userRef, userData)
}

export async function getUser(userId: string): Promise<User | null> {
  const userRef = ref(database, `${USERS_PATH}/${userId}`)
  const snapshot = await get(userRef)
  if (!snapshot.exists()) return null
  return snapshot.val() as User
}

export async function getUserByUserName(userName: string): Promise<User | null> {
  const usersRef = ref(database, USERS_PATH)
  const snapshot = await get(usersRef)
  if (!snapshot.exists()) return null
  
  const users = snapshot.val()
  for (const userId in users) {
    if (userId === userName) {
      return users[userId] as User
    }
  }
  return null
}

export async function updateUser(userId: string, updates: Partial<User>) {
  const userRef = ref(database, `${USERS_PATH}/${userId}`)
  const currentUser = await getUser(userId)
  // console.log('currentUser', 'updates', currentUser, updates)
  if (!currentUser) throw new Error('User not found')
  
  const updatedUser = { ...currentUser, ...updates }
  // console.log('updatedUser', updatedUser)
  await set(userRef, updatedUser)
  return updatedUser
}

export async function updateUserContent(userId: string, contentType: ContentType, data: {
  text?: string
  imageFile?: File
  videoFile?: File
  visible?: boolean
}) {
  const user = await getUser(userId)
  if (!user) throw new Error('User not found')

  // Delete old files if changing content type or uploading new files
  if (user.ImageUrl && (contentType !== 'Image' || data.imageFile)) {
    await deleteFile(user.ImageUrl)
  }
  if (user.VideoUrl && (contentType !== 'Video' || data.videoFile)) {
    await deleteFile(user.VideoUrl)
  }

  const updates: Partial<User> = {
    ContentType: contentType,
    Text: data.text || 'No Text',
    visible: data.visible ?? true,
  }

  // Upload new files if provided
  if (data.imageFile && contentType === 'Image') {
    updates.ImageUrl = await uploadFile(data.imageFile, userId, 'image')
    updates.VideoUrl = ''
  } else if (data.videoFile && contentType === 'Video') {
    updates.VideoUrl = await uploadFile(data.videoFile, userId, 'video')
    updates.ImageUrl = ''
  } else if (contentType === 'Text') {
    updates.ImageUrl = ''
    updates.VideoUrl = ''
  }

  const updated = await updateUser(userId, updates)
  return updated
}

export async function incrementUserViews(userId: string) {
  const user = await getUser(userId)
  if (!user) return
  
  await updateUser(userId, { Seen: user.Seen + 1 })
}

export async function login(userName: string, password: string) {
  const user = await getUserByUserName(userName)
  if (user && user.Password === password) {
    localStorage.setItem(AUTH_KEY, JSON.stringify({ userId: user.id, userName: userName }))
    return { userId: user.id, userName: userName }
  }
  throw new Error('Неверный ID или пароль')
}

export function logout() {
  localStorage.removeItem(AUTH_KEY)
}

export function currentAuth() {
  const raw = localStorage.getItem(AUTH_KEY)
  if (!raw) return null
  try { return JSON.parse(raw) as { userId: string, userName: string } } catch { return null }
}

export async function testFirebaseConnection(): Promise<boolean> {
  try {
    const testRef = ref(database, 'test/connection')
    const testData = { timestamp: Date.now(), status: 'connected' }
    
    await set(testRef, testData)
    const snapshot = await get(testRef)
    await remove(testRef)
    
    return snapshot.exists() && snapshot.val().status === 'connected'
  } catch (error) {
    console.error('Firebase connection test failed:', error)
    return false
  }
}

export async function initDemoData() {
  // Create demo user if doesn't exist
  const demoUser = await getUserByUserName('AB12CD')
  if (!demoUser) {
    const demo: User = {
      id: 'AB12CD',
      userName: 'AB12CD',
      ContentType: 'Text',
      Password: 'demo123',
      Seen: 9,
      Text: '«Make more, think less.»',
      visible: true,
      updatedAt: dayjs().subtract(1, 'day').toISOString(),
    }
    await saveUser(demo)
  }
}
