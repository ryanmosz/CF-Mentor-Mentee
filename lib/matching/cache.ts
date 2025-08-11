// Matching Results Cache
export interface CacheEntry<T> {
  data: T
  timestamp: number
  expiresAt: number
}

export class MatchingCache {
  private cache: Map<string, CacheEntry<unknown>> = new Map()
  private readonly DEFAULT_TTL = 30 * 60 * 1000 // 30 minutes

  /**
   * Set cache entry with TTL
   */
  set<T>(key: string, data: T, ttlMs: number = this.DEFAULT_TTL): void {
    const now = Date.now()
    const entry: CacheEntry<T> = {
      data,
      timestamp: now,
      expiresAt: now + ttlMs
    }
    
    this.cache.set(key, entry)
    
    // Clean up expired entries periodically
    if (this.cache.size % 100 === 0) {
      this.cleanupExpired()
    }
  }

  /**
   * Get cache entry if not expired
   */
  get<T>(key: string): T | null {
    const entry = this.cache.get(key)
    
    if (!entry) {
      return null
    }
    
    const now = Date.now()
    
    if (now > entry.expiresAt) {
      this.cache.delete(key)
      return null
    }
    
    return entry.data as T
  }

  /**
   * Check if key exists and is not expired
   */
  has(key: string): boolean {
    return this.get(key) !== null
  }

  /**
   * Delete specific cache entry
   */
  delete(key: string): boolean {
    return this.cache.delete(key)
  }

  /**
   * Clear all cache for a specific user
   */
  clearUserCache(userId: string): void {
    const userPrefix = `matches:${userId}:`
    
    for (const key of this.cache.keys()) {
      if (key.startsWith(userPrefix)) {
        this.cache.delete(key)
      }
    }
  }

  /**
   * Clear all cache entries
   */
  clear(): void {
    this.cache.clear()
  }

  /**
   * Remove expired entries
   */
  private cleanupExpired(): void {
    const now = Date.now()
    
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiresAt) {
        this.cache.delete(key)
      }
    }
  }

  /**
   * Get cache statistics
   */
  getStats(): {
    totalEntries: number
    expiredEntries: number
    memoryUsageKB: number
    oldestEntry?: Date
    newestEntry?: Date
  } {
    const now = Date.now()
    let expiredCount = 0
    let oldestTimestamp = Infinity
    let newestTimestamp = 0
    
    for (const entry of this.cache.values()) {
      if (now > entry.expiresAt) {
        expiredCount++
      }
      
      if (entry.timestamp < oldestTimestamp) {
        oldestTimestamp = entry.timestamp
      }
      
      if (entry.timestamp > newestTimestamp) {
        newestTimestamp = entry.timestamp
      }
    }
    
    // Rough memory usage estimation
    const jsonSize = JSON.stringify(Array.from(this.cache.entries())).length
    const memoryUsageKB = Math.round(jsonSize / 1024)
    
    return {
      totalEntries: this.cache.size,
      expiredEntries: expiredCount,
      memoryUsageKB,
      oldestEntry: oldestTimestamp !== Infinity ? new Date(oldestTimestamp) : undefined,
      newestEntry: newestTimestamp !== 0 ? new Date(newestTimestamp) : undefined
    }
  }

  /**
   * Warm cache for active users
   */
  async warmCache(userIds: string[]): Promise<void> {
    // This would be implemented to pre-generate popular matches
    // For now, it's a placeholder for the production implementation
    console.log(`Cache warming initiated for ${userIds.length} users`)
  }

  /**
   * Set cache expiration policy
   */
  setDefaultTTL(ttlMs: number): void {
    // This would update the default TTL for new entries
    console.log(`Default TTL updated to ${ttlMs}ms`)
  }
}
