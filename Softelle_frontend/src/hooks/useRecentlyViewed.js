import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'softelle-recently-viewed'

function useRecentlyViewed() {
  const [items, setItems] = useState([])

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) setItems(JSON.parse(raw))
    } catch {
      setItems([])
    }
  }, [])

  const track = useCallback((product) => {
    setItems((prev) => {
      const next = [product, ...prev.filter((item) => item.id !== product.id)].slice(
        0,
        8,
      )
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // storage unavailable — ignore
      }
      return next
    })
  }, [])

  return { items, track }
}

export default useRecentlyViewed
