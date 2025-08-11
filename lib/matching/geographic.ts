// Geographic Matching and Distance Calculation
export interface Location {
  city: string
  state: string
  country: string
  latitude?: number
  longitude?: number
}

export class GeographicMatcher {
  private coordinateCache: Map<string, { lat: number; lng: number }> = new Map()

  /**
   * Calculate distance between two locations in kilometers
   */
  async calculateDistance(location1: string, location2: string): Promise<number> {
    const coords1 = await this.getCoordinates(location1)
    const coords2 = await this.getCoordinates(location2)

    if (!coords1 || !coords2) {
      return 0 // Return 0 if we can't geocode
    }

    return this.haversineDistance(coords1, coords2)
  }

  /**
   * Get coordinates for a location string (mock implementation)
   */
  private async getCoordinates(location: string): Promise<{ lat: number; lng: number } | null> {
    const normalized = location.toLowerCase().trim()
    
    // Check cache first
    if (this.coordinateCache.has(normalized)) {
      return this.coordinateCache.get(normalized)!
    }

    // Mock coordinate lookup for common cities
    const coordinates = this.mockGeocode(normalized)
    
    if (coordinates) {
      this.coordinateCache.set(normalized, coordinates)
      return coordinates
    }

    return null
  }

  /**
   * Mock geocoding service - in production, use Google Maps API or similar
   */
  private mockGeocode(location: string): { lat: number; lng: number } | null {
    const cityCoordinates: Record<string, { lat: number; lng: number }> = {
      // Texas
      'austin, tx': { lat: 30.2672, lng: -97.7431 },
      'austin, texas': { lat: 30.2672, lng: -97.7431 },
      'dallas, tx': { lat: 32.7767, lng: -96.7970 },
      'houston, tx': { lat: 29.7604, lng: -95.3698 },
      'san antonio, tx': { lat: 29.4241, lng: -98.4936 },
      
      // California
      'san francisco, ca': { lat: 37.7749, lng: -122.4194 },
      'los angeles, ca': { lat: 34.0522, lng: -118.2437 },
      'san diego, ca': { lat: 32.7157, lng: -117.1611 },
      'palo alto, ca': { lat: 37.4419, lng: -122.1430 },
      'mountain view, ca': { lat: 37.3861, lng: -122.0839 },
      
      // New York
      'new york, ny': { lat: 40.7128, lng: -74.0060 },
      'brooklyn, ny': { lat: 40.6782, lng: -73.9442 },
      
      // Other major cities
      'seattle, wa': { lat: 47.6062, lng: -122.3321 },
      'denver, co': { lat: 39.7392, lng: -104.9903 },
      'chicago, il': { lat: 41.8781, lng: -87.6298 },
      'boston, ma': { lat: 42.3601, lng: -71.0589 },
      'atlanta, ga': { lat: 33.7490, lng: -84.3880 },
      'miami, fl': { lat: 25.7617, lng: -80.1918 },
      
      // International
      'london, uk': { lat: 51.5074, lng: -0.1278 },
      'toronto, canada': { lat: 43.6532, lng: -79.3832 },
      'berlin, germany': { lat: 52.5200, lng: 13.4050 },
      'singapore': { lat: 1.3521, lng: 103.8198 },
      'sydney, australia': { lat: -33.8688, lng: 151.2093 }
    }

    // Try exact match first
    if (cityCoordinates[location]) {
      return cityCoordinates[location]
    }

    // Try fuzzy matching
    for (const [city, coords] of Object.entries(cityCoordinates)) {
      if (location.includes(city.split(',')[0]) || city.includes(location.split(',')[0])) {
        return coords
      }
    }

    // Default to Austin, TX for unknown locations
    return { lat: 30.2672, lng: -97.7431 }
  }

  /**
   * Calculate distance using Haversine formula
   */
  private haversineDistance(
    coords1: { lat: number; lng: number },
    coords2: { lat: number; lng: number }
  ): number {
    const R = 6371 // Earth's radius in kilometers

    const dLat = this.toRadians(coords2.lat - coords1.lat)
    const dLng = this.toRadians(coords2.lng - coords1.lng)

    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(coords1.lat)) * Math.cos(this.toRadians(coords2.lat)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2)

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    const distance = R * c

    return Math.round(distance * 10) / 10 // Round to 1 decimal place
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180)
  }

  /**
   * Check if two locations are in the same region
   */
  async isSameRegion(location1: string, location2: string, regionType: 'city' | 'state' | 'country'): Promise<boolean> {
    const normalized1 = location1.toLowerCase()
    const normalized2 = location2.toLowerCase()

    switch (regionType) {
      case 'city':
        return this.extractCity(normalized1) === this.extractCity(normalized2)
      case 'state':
        return this.extractState(normalized1) === this.extractState(normalized2)
      case 'country':
        return this.extractCountry(normalized1) === this.extractCountry(normalized2)
      default:
        return false
    }
  }

  private extractCity(location: string): string {
    return location.split(',')[0]?.trim() || ''
  }

  private extractState(location: string): string {
    const parts = location.split(',')
    if (parts.length >= 2) {
      return parts[1].trim()
    }
    return ''
  }

  private extractCountry(location: string): string {
    const parts = location.split(',')
    if (parts.length >= 3) {
      return parts[2].trim()
    }
    
    // Infer country from state/region patterns
    const stateOrRegion = this.extractState(location)
    
    if (['tx', 'ca', 'ny', 'wa', 'il', 'ma', 'fl', 'ga', 'co', 'texas', 'california', 'new york'].includes(stateOrRegion)) {
      return 'united states'
    }
    
    if (['uk', 'england', 'scotland', 'wales'].includes(stateOrRegion)) {
      return 'united kingdom'
    }
    
    return 'united states' // Default assumption
  }

  /**
   * Find users within a certain radius
   */
  async findUsersWithinRadius(
    centerLocation: string, 
    radiusKm: number, 
    userLocations: Array<{ id: string; location: string }>
  ): Promise<Array<{ id: string; location: string; distance: number }>> {
    const results = []

    for (const user of userLocations) {
      const distance = await this.calculateDistance(centerLocation, user.location)
      
      if (distance <= radiusKm) {
        results.push({
          ...user,
          distance
        })
      }
    }

    return results.sort((a, b) => a.distance - b.distance)
  }

  /**
   * Get timezone offset for a location (simplified)
   */
  getTimezoneOffset(location: string): number {
    const normalized = location.toLowerCase()
    
    // Simplified timezone mapping
    if (normalized.includes('tx') || normalized.includes('texas') || 
        normalized.includes('austin') || normalized.includes('dallas')) {
      return -6 // CST
    }
    
    if (normalized.includes('ca') || normalized.includes('california') || 
        normalized.includes('san francisco') || normalized.includes('los angeles')) {
      return -8 // PST
    }
    
    if (normalized.includes('ny') || normalized.includes('new york')) {
      return -5 // EST
    }
    
    if (normalized.includes('uk') || normalized.includes('london')) {
      return 0 // GMT
    }
    
    return -6 // Default to CST
  }

  /**
   * Clear coordinate cache
   */
  clearCache(): void {
    this.coordinateCache.clear()
  }
}
