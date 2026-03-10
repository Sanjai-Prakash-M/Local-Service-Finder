"use client"

import { useState, useEffect } from "react"

interface Location {
  latitude: number
  longitude: number
  city?: string
  state?: string
  country?: string
  address?: string
  postalCode?: string
}

interface LocationError {
  code: number
  message: string
}

export function useLocation() {
  const [location, setLocation] = useState<Location | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<LocationError | null>(null)
  const [permission, setPermission] = useState<"granted" | "denied" | "prompt" | null>(null)

  // Get current position using browser geolocation
  const getCurrentLocation = async () => {
    if (!navigator.geolocation) {
      setError({ code: 0, message: "Geolocation is not supported by this browser" })
      return
    }

    setLoading(true)
    setError(null)

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          resolve,
          reject,
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 300000, // 5 minutes
          }
        )
      })

      const { latitude, longitude } = position.coords
      
      // Get address details from coordinates
      const addressData = await reverseGeocode(latitude, longitude)
      
      const locationData: Location = {
        latitude,
        longitude,
        ...addressData,
      }

      setLocation(locationData)
      setPermission("granted")
      
      // Store in localStorage for future use
      localStorage.setItem("userLocation", JSON.stringify(locationData))
      
    } catch (err: any) {
      const locationError: LocationError = {
        code: err.code || 0,
        message: getErrorMessage(err.code || 0),
      }
      setError(locationError)
      
      if (err.code === 1) {
        setPermission("denied")
      }
    } finally {
      setLoading(false)
    }
  }

  // Reverse geocoding to get address from coordinates
  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      // Using OpenStreetMap Nominatim API (free, no API key required)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`
      )
      
      if (!response.ok) {
        throw new Error("Failed to fetch address")
      }
      
      const data = await response.json()
      
      return {
        address: data.display_name,
        city: data.address?.city || data.address?.town || data.address?.village,
        state: data.address?.state,
        country: data.address?.country,
        postalCode: data.address?.postcode,
      }
    } catch (error) {
      console.error("Reverse geocoding failed:", error)
      return {}
    }
  }

  // Get location from IP address as fallback
  const getLocationFromIP = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch("https://ipapi.co/json/")
      if (!response.ok) {
        throw new Error("Failed to fetch location from IP")
      }
      
      const data = await response.json()
      
      const locationData: Location = {
        latitude: data.latitude,
        longitude: data.longitude,
        city: data.city,
        state: data.region,
        country: data.country_name,
        address: `${data.city}, ${data.region}, ${data.country_name}`,
        postalCode: data.postal,
      }

      setLocation(locationData)
      localStorage.setItem("userLocation", JSON.stringify(locationData))
      
    } catch (err: any) {
      setError({ code: 0, message: "Failed to get location from IP" })
    } finally {
      setLoading(false)
    }
  }

  // Search for locations by query
  const searchLocation = async (query: string) => {
    if (!query.trim()) return []

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`
      )
      
      if (!response.ok) {
        throw new Error("Failed to search locations")
      }
      
      const data = await response.json()
      
      return data.map((item: any) => ({
        latitude: parseFloat(item.lat),
        longitude: parseFloat(item.lon),
        address: item.display_name,
        city: item.address?.city || item.address?.town || item.address?.village,
        state: item.address?.state,
        country: item.address?.country,
        postalCode: item.address?.postcode,
      }))
    } catch (error) {
      console.error("Location search failed:", error)
      return []
    }
  }

  // Get error message based on error code
  const getErrorMessage = (code: number): string => {
    switch (code) {
      case 1:
        return "Location access denied by user"
      case 2:
        return "Location information is unavailable"
      case 3:
        return "Location request timed out"
      default:
        return "An unknown error occurred while retrieving location"
    }
  }

  // Load saved location on mount
  useEffect(() => {
    const savedLocation = localStorage.getItem("userLocation")
    if (savedLocation) {
      try {
        setLocation(JSON.parse(savedLocation))
      } catch (error) {
        console.error("Failed to parse saved location:", error)
        localStorage.removeItem("userLocation")
      }
    }
  }, [])

  // Check geolocation permission status
  useEffect(() => {
    if (navigator.permissions) {
      navigator.permissions.query({ name: "geolocation" }).then((result) => {
        setPermission(result.state as "granted" | "denied" | "prompt")
      })
    }
  }, [])

  return {
    location,
    loading,
    error,
    permission,
    getCurrentLocation,
    getLocationFromIP,
    searchLocation,
    clearLocation: () => {
      setLocation(null)
      localStorage.removeItem("userLocation")
    },
  }
}
