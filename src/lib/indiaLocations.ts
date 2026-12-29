export interface StateDistrictMap {
  name: string
  type: 'State' | 'Union Territory'
  districts: string[]
  center: [number, number]
}

// All 28 Indian States and 8 Union Territories
export const INDIA_STATES_AND_UTS: StateDistrictMap[] = [
  { name: 'Andhra Pradesh', type: 'State', districts: ['Visakhapatnam', 'Vijayawada (NTR)', 'Guntur', 'Tirupati', 'Kurnool', 'Nellore', 'Kakinada'], center: [15.9129, 79.74] },
  { name: 'Arunachal Pradesh', type: 'State', districts: ['Itanagar Capital Complex', 'Tawang', 'Papum Pare', 'East Siang', 'Changlang'], center: [27.0844, 93.6053] },
  { name: 'Assam', type: 'State', districts: ['Kamrup Metropolitan', 'Dibrugarh', 'Silchar (Cachar)', 'Jorhat', 'Nagaon'], center: [26.1445, 91.7362] },
  { name: 'Bihar', type: 'State', districts: ['Patna', 'Gaya', 'Muzaffarpur', 'Bhagalpur', 'Darbhanga', 'Purnia'], center: [25.5941, 85.1376] },
  { name: 'Chhattisgarh', type: 'State', districts: ['Raipur', 'Bilaspur', 'Durg', 'Korba', 'Jagdalpur (Bastar)'], center: [21.2514, 81.6296] },
  { name: 'Goa', type: 'State', districts: ['North Goa', 'South Goa'], center: [15.4909, 73.8278] },
  { name: 'Gujarat', type: 'State', districts: ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Gandhinagar', 'Bhavnagar'], center: [23.0225, 72.5714] },
  { name: 'Haryana', type: 'State', districts: ['Gurugram', 'Faridabad', 'Hisar', 'Panipat', 'Karnal', 'Ambala'], center: [28.4595, 77.0266] },
  { name: 'Himachal Pradesh', type: 'State', districts: ['Shimla', 'Kangra', 'Mandi', 'Solan', 'Kullu'], center: [31.1048, 77.1734] },
  { name: 'Jharkhand', type: 'State', districts: ['Ranchi', 'East Singhbhum', 'Dhanbad', 'Bokaro', 'Hazaribagh'], center: [23.3441, 85.3096] },
  { name: 'Karnataka', type: 'State', districts: ['Bengaluru Urban', 'Mysuru', 'Dakshina Kannada', 'Dharwad', 'Belagavi', 'Tumakuru'], center: [12.9716, 77.5946] },
  { name: 'Kerala', type: 'State', districts: ['Thiruvananthapuram', 'Ernakulam', 'Kozhikode', 'Thrissur', 'Kottayam', 'Kollam'], center: [9.9312, 76.2673] },
  { name: 'Madhya Pradesh', type: 'State', districts: ['Bhopal', 'Indore', 'Jabalpur', 'Gwalior', 'Ujjain'], center: [23.2599, 77.4126] },
  { name: 'Maharashtra', type: 'State', districts: ['Mumbai City', 'Mumbai Suburban', 'Pune', 'Nagpur', 'Thane', 'Nashik', 'Aurangabad'], center: [19.076, 72.8777] },
  { name: 'Manipur', type: 'State', districts: ['Imphal West', 'Imphal East', 'Thoubal', 'Bishnupur'], center: [24.817, 93.9368] },
  { name: 'Meghalaya', type: 'State', districts: ['East Khasi Hills', 'West Garo Hills', 'Ri-Bhoi'], center: [25.5788, 91.8933] },
  { name: 'Mizoram', type: 'State', districts: ['Aizawl', 'Lunglei', 'Champhai'], center: [23.7271, 92.7176] },
  { name: 'Nagaland', type: 'State', districts: ['Kohima', 'Dimapur', 'Mokokchung'], center: [25.6751, 94.1086] },
  { name: 'Odisha', type: 'State', districts: ['Khordha', 'Cuttack', 'Sambalpur', 'Ganjam', 'Sundargarh'], center: [20.2961, 85.8245] },
  { name: 'Punjab', type: 'State', districts: ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'SAS Nagar (Mohali)'], center: [30.901, 75.8573] },
  { name: 'Rajasthan', type: 'State', districts: ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Ajmer', 'Bikaner'], center: [26.9124, 75.7873] },
  { name: 'Sikkim', type: 'State', districts: ['Gangtok', 'Namchi', 'Gyalshing'], center: [27.3389, 88.6065] },
  { name: 'Tamil Nadu', type: 'State', districts: ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Vellore'], center: [13.0827, 80.2707] },
  { name: 'Telangana', type: 'State', districts: ['Hyderabad', 'Rangareddy', 'Warangal', 'Nizamabad', 'Khammam'], center: [17.385, 78.4867] },
  { name: 'Tripura', type: 'State', districts: ['West Tripura', 'Gomati', 'Dhalai'], center: [23.8315, 91.2868] },
  { name: 'Uttar Pradesh', type: 'State', districts: ['Lucknow', 'Noida (Gautam Buddha Nagar)', 'Kanpur Nagar', 'Varanasi', 'Agra', 'Prayagraj', 'Ghaziabad'], center: [26.8467, 80.9462] },
  { name: 'Uttarakhand', type: 'State', districts: ['Dehradun', 'Haridwar', 'Nainital', 'Udham Singh Nagar'], center: [30.3165, 78.0322] },
  { name: 'West Bengal', type: 'State', districts: ['Kolkata', 'Howrah', 'North 24 Parganas', 'Darjeeling', 'Paschim Bardhaman'], center: [22.5726, 88.3639] },
  // 8 Union Territories
  { name: 'Andaman and Nicobar Islands', type: 'Union Territory', districts: ['South Andaman', 'North and Middle Andaman', 'Nicobar'], center: [11.6234, 92.7265] },
  { name: 'Chandigarh', type: 'Union Territory', districts: ['Chandigarh'], center: [30.7333, 76.7794] },
  { name: 'Dadra and Nagar Haveli and Daman and Diu', type: 'Union Territory', districts: ['Dadra and Nagar Haveli', 'Daman', 'Diu'], center: [20.3974, 72.8328] },
  { name: 'Delhi', type: 'Union Territory', districts: ['Central Delhi', 'New Delhi', 'South Delhi', 'North Delhi', 'East Delhi', 'West Delhi'], center: [28.6139, 77.209] },
  { name: 'Jammu and Kashmir', type: 'Union Territory', districts: ['Srinagar', 'Jammu', 'Anantnag', 'Baramulla'], center: [34.0837, 74.7973] },
  { name: 'Ladakh', type: 'Union Territory', districts: ['Leh', 'Kargil'], center: [34.1526, 77.5771] },
  { name: 'Lakshadweep', type: 'Union Territory', districts: ['Kavaratti', 'Agatti', 'Minicoy'], center: [10.5667, 72.6417] },
  { name: 'Puducherry', type: 'Union Territory', districts: ['Puducherry', 'Karaikal', 'Mahe', 'Yanam'], center: [11.9416, 79.8083] },
]

export function getDistrictsForState(stateName: string): string[] {
  const entry = INDIA_STATES_AND_UTS.find((s) => s.name === stateName)
  return entry ? entry.districts : []
}

export function getCenterForState(stateName: string): [number, number] {
  const entry = INDIA_STATES_AND_UTS.find((s) => s.name === stateName)
  return entry ? entry.center : [20.5937, 78.9629]
}

export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return Math.round(R * c * 10) / 10
}
