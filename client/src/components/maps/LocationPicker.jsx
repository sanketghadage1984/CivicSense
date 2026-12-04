import React, { useEffect, useRef, useState } from 'react'
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MapPin, Crosshair, Loader2 } from 'lucide-react'
import Button from '../ui/Button'
import { useGeolocation } from '../../hooks/useGeolocation'

// Fix Leaflet marker icons in Vite/webpack
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const customIcon = new L.Icon({
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

function DraggableMarker({ position, onPositionChange }) {
  const markerRef = useRef(null)

  useMapEvents({
    click(e) {
      onPositionChange(e.latlng.lat, e.latlng.lng)
    },
  })

  const eventHandlers = {
    dragend() {
      const marker = markerRef.current
      if (marker) {
        const latlng = marker.getLatLng()
        onPositionChange(latlng.lat, latlng.lng)
      }
    },
  }

  if (!position) return null

  return (
    <Marker
      draggable
      eventHandlers={eventHandlers}
      position={[position.lat, position.lng]}
      ref={markerRef}
      icon={customIcon}
    />
  )
}

function MapCenterUpdater({ position }) {
  const map = useMapEvents({})
  useEffect(() => {
    if (position) {
      map.setView([position.lat, position.lng], map.getZoom())
    }
  }, [position, map])
  return null
}

export default function LocationPicker({ value, onChange, error }) {
  const [position, setPosition] = useState(
    value?.lat && value?.lng ? { lat: value.lat, lng: value.lng } : null
  )
  const { position: geoPos, loading: geoLoading, error: geoError, getPosition } = useGeolocation()
  const defaultCenter = [20.5937, 78.9629] // India

  useEffect(() => {
    if (geoPos && !position) {
      setPosition(geoPos)
      onChange(geoPos.lat, geoPos.lng)
    }
  }, [geoPos])

  const handlePositionChange = (lat, lng) => {
    const pos = { lat: parseFloat(lat.toFixed(6)), lng: parseFloat(lng.toFixed(6)) }
    setPosition(pos)
    onChange(pos.lat, pos.lng)
  }

  const handleUseMyLocation = () => {
    getPosition()
  }

  useEffect(() => {
    if (geoPos) {
      handlePositionChange(geoPos.lat, geoPos.lng)
    }
  }, [geoPos])

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <MapPin size={14} className="text-teal-600" />
          <span>Click on the map or drag the pin to select location</span>
        </div>
        <Button
          variant="outline-teal"
          size="sm"
          icon={geoLoading ? Loader2 : Crosshair}
          onClick={handleUseMyLocation}
          loading={geoLoading}
        >
          Use My Location
        </Button>
      </div>

      {geoError && (
        <p className="text-xs text-amber-600 bg-amber-50 px-3 py-2 rounded-lg">{geoError}</p>
      )}

      <div className={`rounded-xl overflow-hidden border-2 ${error ? 'border-red-400' : 'border-slate-200'}`}>
        <MapContainer
          center={position ? [position.lat, position.lng] : defaultCenter}
          zoom={position ? 15 : 5}
          style={{ height: '320px', width: '100%' }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <DraggableMarker position={position} onPositionChange={handlePositionChange} />
          {position && <MapCenterUpdater position={position} />}
        </MapContainer>
      </div>

      {position && (
        <div className="flex items-center gap-4 text-xs text-slate-500 bg-slate-50 rounded-lg px-3 py-2">
          <span>📍 Lat: <strong className="text-slate-700">{position.lat}</strong></span>
          <span>Lng: <strong className="text-slate-700">{position.lng}</strong></span>
        </div>
      )}

      {!position && (
        <p className="text-xs text-slate-400 text-center">No location selected yet</p>
      )}

      {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
    </div>
  )
}
