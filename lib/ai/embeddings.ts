// OpenAI Embeddings Integration (Mock Implementation)
import { createHash } from 'crypto'

export interface EmbeddingVector {
  text: string
  vector: number[]
  timestamp: Date
}

class AIEmbeddings {
  private static instance: AIEmbeddings
  private cache: Map<string, EmbeddingVector> = new Map()
  private readonly VECTOR_DIMENSION = 1536 // OpenAI ada-002 dimension

  static getInstance(): AIEmbeddings {
    if (!AIEmbeddings.instance) {
      AIEmbeddings.instance = new AIEmbeddings()
    }
    return AIEmbeddings.instance
  }

  /**
   * Generate embeddings for text (mock implementation)
   * In production, this would call OpenAI API
   */
  async generateEmbedding(text: string): Promise<number[]> {
    const cacheKey = this.createCacheKey(text)
    
    // Check cache first
    const cached = this.cache.get(cacheKey)
    if (cached) {
      return cached.vector
    }

    // Mock embedding generation using deterministic pseudo-random
    const vector = this.generateMockEmbedding(text)
    
    // Cache the result
    this.cache.set(cacheKey, {
      text,
      vector,
      timestamp: new Date()
    })

    return vector
  }

  /**
   * Calculate cosine similarity between two embeddings
   */
  private calculateCosineSimilarity(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length) {
      throw new Error('Vectors must have the same dimension')
    }

    let dotProduct = 0
    let normA = 0
    let normB = 0

    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i]
      normA += vecA[i] * vecA[i]
      normB += vecB[i] * vecB[i]
    }

    if (normA === 0 || normB === 0) {
      return 0
    }

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB))
  }

  /**
   * Calculate semantic similarity between two texts
   */
  async calculateSimilarity(textA: string, textB: string): Promise<number> {
    const [embeddingA, embeddingB] = await Promise.all([
      this.generateEmbedding(textA),
      this.generateEmbedding(textB)
    ])

    const similarity = this.calculateCosineSimilarity(embeddingA, embeddingB)
    
    // Normalize to 0-1 range and apply semantic boost for keyword matches
    const normalizedSimilarity = (similarity + 1) / 2
    const keywordBoost = this.calculateKeywordBoost(textA, textB)
    
    return Math.min(1.0, normalizedSimilarity + keywordBoost)
  }

  /**
   * Generate mock embedding vector using deterministic pseudo-random based on text content
   */
  private generateMockEmbedding(text: string): number[] {
    const normalized = text.toLowerCase().trim()
    const hash = createHash('sha256').update(normalized).digest()
    
    const vector: number[] = []
    
    // Generate deterministic vector based on text hash
    for (let i = 0; i < this.VECTOR_DIMENSION; i++) {
      const byteIndex = i % hash.length
      const byte = hash[byteIndex]
      
      // Create pseudo-random float between -1 and 1
      const value = (byte / 255) * 2 - 1
      
      // Add some variance based on text characteristics
      const charCode = normalized.charCodeAt(i % normalized.length) || 0
      const variance = (charCode / 255) * 0.1 - 0.05
      
      vector.push(value + variance)
    }

    // Add semantic patterns based on keywords
    this.addSemanticPatterns(vector, normalized)
    
    // Normalize vector
    const norm = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0))
    return vector.map(val => val / norm)
  }

  /**
   * Add semantic patterns to embedding based on domain-specific keywords
   */
  private addSemanticPatterns(vector: number[], text: string): void {
    const techKeywords = [
      'engineering', 'software', 'ai', 'machine learning', 'cloud', 'devops',
      'javascript', 'python', 'react', 'node', 'typescript', 'kubernetes'
    ]
    
    const businessKeywords = [
      'marketing', 'sales', 'growth', 'revenue', 'business model', 'strategy',
      'fundraising', 'venture capital', 'startup', 'scaling', 'operations'
    ]
    
    const leadershipKeywords = [
      'leadership', 'management', 'team building', 'culture', 'hiring',
      'mentoring', 'coaching', 'vision', 'communication', 'collaboration'
    ]

    // Apply keyword-based modifications to specific vector dimensions
    this.applyKeywordPattern(vector, text, techKeywords, 0, 200)
    this.applyKeywordPattern(vector, text, businessKeywords, 200, 400)
    this.applyKeywordPattern(vector, text, leadershipKeywords, 400, 600)
  }

  private applyKeywordPattern(
    vector: number[], 
    text: string, 
    keywords: string[], 
    startDim: number, 
    endDim: number
  ): void {
    const matchCount = keywords.filter(keyword => text.includes(keyword)).length
    
    if (matchCount > 0) {
      const boost = Math.min(0.3, matchCount * 0.1)
      
      for (let i = startDim; i < Math.min(endDim, vector.length); i++) {
        vector[i] += boost
      }
    }
  }

  /**
   * Calculate keyword-based similarity boost
   */
  private calculateKeywordBoost(textA: string, textB: string): number {
    const wordsA = new Set(textA.toLowerCase().split(/\s+/))
    const wordsB = new Set(textB.toLowerCase().split(/\s+/))
    
    const intersection = new Set([...wordsA].filter(word => wordsB.has(word)))
    const union = new Set([...wordsA, ...wordsB])
    
    if (union.size === 0) return 0
    
    const jaccardSimilarity = intersection.size / union.size
    
    // Scale down the boost to prevent overwhelming the cosine similarity
    return jaccardSimilarity * 0.1
  }

  private createCacheKey(text: string): string {
    return createHash('md5').update(text.toLowerCase().trim()).digest('hex')
  }

  /**
   * Batch generate embeddings for multiple texts
   */
  async generateBatchEmbeddings(texts: string[]): Promise<number[][]> {
    return Promise.all(texts.map(text => this.generateEmbedding(text)))
  }

  /**
   * Find most similar texts from a corpus
   */
  async findSimilarTexts(
    queryText: string, 
    corpus: string[], 
    limit: number = 5
  ): Promise<Array<{ text: string; similarity: number; index: number }>> {
    const queryEmbedding = await this.generateEmbedding(queryText)
    const corpusEmbeddings = await this.generateBatchEmbeddings(corpus)
    
    const similarities = corpusEmbeddings.map((embedding, index) => ({
      text: corpus[index],
      similarity: this.calculateCosineSimilarity(queryEmbedding, embedding),
      index
    }))
    
    return similarities
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, limit)
  }

  /**
   * Clear cache (for testing)
   */
  clearCache(): void {
    this.cache.clear()
  }

  /**
   * Get cache stats
   */
  getCacheStats(): { size: number; oldestEntry?: Date; newestEntry?: Date } {
    const entries = Array.from(this.cache.values())
    
    if (entries.length === 0) {
      return { size: 0 }
    }
    
    const timestamps = entries.map(entry => entry.timestamp)
    
    return {
      size: entries.length,
      oldestEntry: new Date(Math.min(...timestamps.map(t => t.getTime()))),
      newestEntry: new Date(Math.max(...timestamps.map(t => t.getTime())))
    }
  }
}

export const aiEmbeddings = AIEmbeddings.getInstance()
