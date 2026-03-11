import math

def haversine(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate the great circle distance between two points 
    on the earth (specified in decimal degrees)
    Returns distance in kilometers.
    """
    # convert decimal degrees to radians 
    lon1, lat1, lon2, lat2 = map(math.radians, [lon1, lat1, lon2, lat2])

    # haversine formula 
    dlon = lon2 - lon1 
    dlat = lat2 - lat1 
    a = math.sin(dlat/2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon/2)**2
    c = 2 * math.asin(math.sqrt(a)) 
    r = 6371 # Radius of earth in kilometers
    return c * r

def get_nearby_institutions_logic(db_institutions, user_lat: float, user_lon: float, radius_km: float = 10.0):
    """
    Filter and sort institutions by distance.
    """
    result = []
    for inst in db_institutions:
        if inst.latitude and inst.longitude:
            dist = haversine(user_lat, user_lon, inst.latitude, inst.longitude)
            if dist <= radius_km:
                inst_dict = {
                    "id": inst.id,
                    "name": inst.name,
                    "address": inst.address,
                    "city": inst.city,
                    "state": inst.state,
                    "pincode": inst.pincode,
                    "latitude": inst.latitude,
                    "longitude": inst.longitude,
                    "phone": inst.phone,
                    "email": inst.email,
                    "opening_time": inst.opening_time,
                    "closing_time": inst.closing_time,
                    "is_active": inst.is_active,
                    "distance_km": round(dist, 2),
                    # Mocking other fields for now
                    "available_slots_today": 15,
                    "current_queue_length": 8,
                    "estimated_wait_minutes": 45,
                    "rating": 4.2
                }
                result.append(inst_dict)
                
    # Sort by distance
    result.sort(key=lambda x: x["distance_km"])
    return result
