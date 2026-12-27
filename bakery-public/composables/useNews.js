import { collection, doc, getDocs, getDoc, query, where } from 'firebase/firestore'

export const useNews = () => {
  const getDb = () => {
    const { db } = useClientFirebase()
    if (!db) throw new Error('PUBLIC: Firestore is not available.')
    return db
  }

  // Newest first by createdAt (stable across edits), falling back to publishedAt.
  const toTime = (n) => n.createdAt?.toDate?.() || n.publishedAt?.toDate?.() || new Date(0)
  const sortNewestFirst = (list) => list.sort((a, b) => toTime(b) - toTime(a))

  // All published news. Sorted here rather than with orderBy: the news list is
  // small, and this needs no composite Firestore index (the indexed query used
  // to fail first on every visit and then fall back to this one).
  const getNews = async () => {
    const snap = await getDocs(query(collection(getDb(), 'news'), where('isPublished', '==', true)))
    return sortNewestFirst(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  }

  const getLatestNews = async (limitCount = 3) => (await getNews()).slice(0, limitCount)

  // One article. A missing or unpublished article (the rules answer
  // "permission denied" for both) throws an error with code 'news/not-found'.
  const getNewsById = async (id) => {
    let snap
    try {
      snap = await getDoc(doc(getDb(), 'news', id))
    } catch (error) {
      if (error?.code === 'permission-denied') {
        const notFound = new Error('News not found')
        notFound.code = 'news/not-found'
        throw notFound
      }
      throw error
    }
    if (!snap.exists() || snap.data().isPublished !== true) {
      const notFound = new Error('News not found')
      notFound.code = 'news/not-found'
      throw notFound
    }
    return { id: snap.id, ...snap.data() }
  }

  return { getNews, getLatestNews, getNewsById }
}
