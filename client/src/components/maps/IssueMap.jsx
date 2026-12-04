import React from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Link } from 'react-router-dom'
import { StatusBadge } from '../ui/Badge'
import { formatDate } from '../../utils/formatters'
import { CATEGORY_COLORS } from '../../utils/constants'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

function getCategoryMarkerIcon(category) {
  const colors = CATEGORY_COLORS[category] || CATEGORY_COLORS['Other']
  const hexColor = colors.hex || '#64748b'

  const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="40" viewBox="0 0 28 40">
    <path d="M14 0C6.268 0 0 6.268 0 14c0 9.333 14 26 14 26S28 23.333 28 14C28 6.268 21.732 0 14 0z" fill="${hexColor}"/>
    <circle cx="14" cy="14" r="7" fill="white"/>
  </svg>`

  return L.divIcon({
    html: svgIcon,
    className: '',
    iconSize: [28, 40],
    iconAnchor: [14, 40],
    popupAnchor: [0, -40],
  })
}

export function extractCoords(complaint) {
  if (complaint.latitude && complaint.longitude) {
    return [complaint.latitude, complaint.longitude]
  }
  if (
    Array.isArray(complaint.location?.coordinates) &&
    complaint.location.coordinates.length === 2 &&
    (complaint.location.coordinates[0] !== 0 || complaint.location.coordinates[1] !== 0)
  ) {
    // GeoJSON is [lng, lat]
    return [complaint.location.coordinates[1], complaint.location.coordinates[0]]
  }
  if (complaint.location?.coordinates?.lat && complaint.location?.coordinates?.lng) {
    return [complaint.location.coordinates.lat, complaint.location.coordinates.lng]
  }
  return null
}

export default function IssueMap({ complaints = [], height = '500px', linkPrefix = '/explore' }) {
  const complaintsWithCoords = complaints
    .map((c) => ({ complaint: c, coords: extractCoords(c) }))
    .filter((item) => item.coords !== null)

  const center =
    complaintsWithCoords.length > 0
      ? complaintsWithCoords[0].coords
      : [19.076, 72.8777] // Default Mumbai / India

  return (
    <div className="rounded-2xl overflow-hidden border border-slate-200/90 shadow-xs">
      <MapContainer
        center={center}
        zoom={complaintsWithCoords.length > 0 ? 12 : 5}
        style={{ height, width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {complaintsWithCoords.map(({ complaint, coords }) => (
          <Marker
            key={complaint._id || complaint.complaintId}
            position={coords}
            icon={getCategoryMarkerIcon(complaint.category)}
          >
            <Popup maxWidth={280}>
              <div className="p-1 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-bold text-slate-900 leading-tight line-clamp-2">
                    {complaint.title}
                  </h4>
                  <StatusBadge status={complaint.status} size="xs" />
                </div>
                <p className="text-xs text-teal-700 font-semibold">{complaint.category}</p>
                <p className="text-xs text-slate-500">
                  📍 {complaint.locationName || 'Location'}
                </p>
                <div className="pt-1 flex items-center justify-between border-t border-slate-100 text-xs">
                  <span className="text-slate-400">{formatDate(complaint.createdAt)}</span>
                  <Link
                    to={`${linkPrefix}/${complaint.complaintId || complaint._id}`}
                    className="font-bold text-teal-600 hover:text-teal-700 underline"
                  >
                    View Details →
                  </Link>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
