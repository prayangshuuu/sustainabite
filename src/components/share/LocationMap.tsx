// src/components/share/LocationMap.tsx
"use client";

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css';
import "leaflet-defaulticon-compatibility";

interface LocationMapProps {
    lat: number;
    lng: number;
    popupText: string;
}

export function LocationMap({ lat, lng, popupText }: LocationMapProps) {
    const center: [number, number] = [lat, lng];
    return (
        <MapContainer center={center} zoom={15} scrollWheelZoom={false} style={{ height: '400px', width: '100%' }} className="border-2 border-border rounded-none">
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker position={[lat, lng]}>
                <Popup>
                    {popupText}
                </Popup>
            </Marker>
        </MapContainer>
    );
}