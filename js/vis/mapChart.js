/**
 * Calcule les statistiques par hôpital et affiche la carte ArcGIS
 */
export function renderHospitalMap({ data, containerId, onHospitalSelect, selectedHospital, selectedContinent = null }) {
  // 1. Agréger les données par Hôpital
  const hospitalGroups = d3.groups(data, d => d.Hospital);
  
  // Base de données des villes avec leurs coordonnées et continent
  const cities = [
    // Amérique du Nord - Plus de villes pour mieux disperser
    { name: "Juneau", country: "USA", continent: "north_america", lat: 58.3019, lon: -134.4197 },
    { name: "Whitehorse", country: "Canada", continent: "north_america", lat: 60.7212, lon: -135.0568 },
    { name: "Yellowknife", country: "Canada", continent: "north_america", lat: 62.4540, lon: -114.3718 },
    { name: "Anchorage", country: "USA", continent: "north_america", lat: 61.2181, lon: -149.9003 },
    { name: "Fairbanks", country: "USA", continent: "north_america", lat: 64.8378, lon: -147.7164 },
    { name: "Vancouver", country: "Canada", continent: "north_america", lat: 49.2827, lon: -123.1207 },
    { name: "Victoria", country: "Canada", continent: "north_america", lat: 48.4284, lon: -123.3656 },
    { name: "Seattle", country: "USA", continent: "north_america", lat: 47.6062, lon: -122.3321 },
    { name: "Portland", country: "USA", continent: "north_america", lat: 45.5152, lon: -122.6784 },
    { name: "Boise", country: "USA", continent: "north_america", lat: 43.6150, lon: -116.2023 },
    { name: "Calgary", country: "Canada", continent: "north_america", lat: 51.0447, lon: -114.0719 },
    { name: "Edmonton", country: "Canada", continent: "north_america", lat: 53.5461, lon: -113.4938 },
    { name: "Helena", country: "USA", continent: "north_america", lat: 46.5891, lon: -112.0391 },
    { name: "Salt Lake City", country: "USA", continent: "north_america", lat: 40.7608, lon: -111.8910 },
    { name: "San Francisco", country: "USA", continent: "north_america", lat: 37.7749, lon: -122.4194 },
    { name: "Sacramento", country: "USA", continent: "north_america", lat: 38.5816, lon: -121.4944 },
    { name: "Oakland", country: "USA", continent: "north_america", lat: 37.8044, lon: -122.2711 },
    { name: "San Jose", country: "USA", continent: "north_america", lat: 37.3382, lon: -121.8863 },
    { name: "Fresno", country: "USA", continent: "north_america", lat: 36.7378, lon: -119.7871 },
    { name: "Las Vegas", country: "USA", continent: "north_america", lat: 36.1699, lon: -115.1398 },
    { name: "Reno", country: "USA", continent: "north_america", lat: 39.5296, lon: -119.8138 },
    { name: "Los Angeles", country: "USA", continent: "north_america", lat: 34.0522, lon: -118.2437 },
    { name: "San Diego", country: "USA", continent: "north_america", lat: 32.7157, lon: -117.1611 },
    { name: "Phoenix", country: "USA", continent: "north_america", lat: 33.4484, lon: -112.0740 },
    { name: "Tucson", country: "USA", continent: "north_america", lat: 32.2226, lon: -110.9747 },
    { name: "Albuquerque", country: "USA", continent: "north_america", lat: 35.0853, lon: -106.6056 },
    { name: "Denver", country: "USA", continent: "north_america", lat: 39.7392, lon: -104.9903 },
    { name: "Colorado Springs", country: "USA", continent: "north_america", lat: 38.8339, lon: -104.8214 },
    { name: "Cheyenne", country: "USA", continent: "north_america", lat: 41.1400, lon: -104.8202 },
    { name: "Omaha", country: "USA", continent: "north_america", lat: 41.2565, lon: -95.9345 },
    { name: "Dallas", country: "USA", continent: "north_america", lat: 32.7767, lon: -96.7970 },
    { name: "Fort Worth", country: "USA", continent: "north_america", lat: 32.7555, lon: -97.3308 },
    { name: "Austin", country: "USA", continent: "north_america", lat: 30.2672, lon: -97.7431 },
    { name: "San Antonio", country: "USA", continent: "north_america", lat: 29.4241, lon: -98.4936 },
    { name: "Houston", country: "USA", continent: "north_america", lat: 29.7604, lon: -95.3698 },
    { name: "New Orleans", country: "USA", continent: "north_america", lat: 29.9511, lon: -90.0715 },
    { name: "Memphis", country: "USA", continent: "north_america", lat: 35.1495, lon: -90.0490 },
    { name: "Nashville", country: "USA", continent: "north_america", lat: 36.1627, lon: -86.7816 },
    { name: "Atlanta", country: "USA", continent: "north_america", lat: 33.7490, lon: -84.3880 },
    { name: "Charlotte", country: "USA", continent: "north_america", lat: 35.2271, lon: -80.8431 },
    { name: "Miami", country: "USA", continent: "north_america", lat: 25.7617, lon: -80.1918 },
    { name: "Orlando", country: "USA", continent: "north_america", lat: 28.5383, lon: -81.3792 },
    { name: "Tampa", country: "USA", continent: "north_america", lat: 27.9506, lon: -82.4572 },
    { name: "Jacksonville", country: "USA", continent: "north_america", lat: 30.3322, lon: -81.6557 },
    { name: "Raleigh", country: "USA", continent: "north_america", lat: 35.7796, lon: -78.6382 },
    { name: "Washington DC", country: "USA", continent: "north_america", lat: 38.9072, lon: -77.0369 },
    { name: "Baltimore", country: "USA", continent: "north_america", lat: 39.2904, lon: -76.6122 },
    { name: "Philadelphia", country: "USA", continent: "north_america", lat: 39.9526, lon: -75.1652 },
    { name: "New York", country: "USA", continent: "north_america", lat: 40.7128, lon: -74.0060 },
    { name: "Boston", country: "USA", continent: "north_america", lat: 42.3601, lon: -71.0589 },
    { name: "Hartford", country: "USA", continent: "north_america", lat: 41.7658, lon: -72.6734 },
    { name: "Providence", country: "USA", continent: "north_america", lat: 41.8240, lon: -71.4128 },
    { name: "Buffalo", country: "USA", continent: "north_america", lat: 42.8864, lon: -78.8784 },
    { name: "Cleveland", country: "USA", continent: "north_america", lat: 41.4993, lon: -81.6944 },
    { name: "Detroit", country: "USA", continent: "north_america", lat: 42.3314, lon: -83.0458 },
    { name: "Chicago", country: "USA", continent: "north_america", lat: 41.8781, lon: -87.6298 },
    { name: "Indianapolis", country: "USA", continent: "north_america", lat: 39.7684, lon: -86.1581 },
    { name: "St. Louis", country: "USA", continent: "north_america", lat: 38.6270, lon: -90.1994 },
    { name: "Kansas City", country: "USA", continent: "north_america", lat: 39.0997, lon: -94.5786 },
    { name: "Minneapolis", country: "USA", continent: "north_america", lat: 44.9778, lon: -93.2650 },
    { name: "Milwaukee", country: "USA", continent: "north_america", lat: 43.0389, lon: -87.9065 },
    { name: "Winnipeg", country: "Canada", continent: "north_america", lat: 49.8951, lon: -97.1384 },
    { name: "Toronto", country: "Canada", continent: "north_america", lat: 43.6532, lon: -79.3832 },
    { name: "Ottawa", country: "Canada", continent: "north_america", lat: 45.4215, lon: -75.6972 },
    { name: "Montreal", country: "Canada", continent: "north_america", lat: 45.5017, lon: -73.5673 },
    { name: "Quebec City", country: "Canada", continent: "north_america", lat: 46.8139, lon: -71.2080 },
    { name: "Halifax", country: "Canada", continent: "north_america", lat: 44.6488, lon: -63.5752 },
    { name: "St. John's", country: "Canada", continent: "north_america", lat: 47.5615, lon: -52.7126 },
    
    // Mexique et Caraïbes
    { name: "Tijuana", country: "Mexico", continent: "north_america", lat: 32.5149, lon: -117.0382 },
    { name: "Mexicali", country: "Mexico", continent: "north_america", lat: 32.6644, lon: -115.4676 },
    { name: "Hermosillo", country: "Mexico", continent: "north_america", lat: 29.0722, lon: -110.9548 },
    { name: "Chihuahua", country: "Mexico", continent: "north_america", lat: 28.6320, lon: -106.0691 },
    { name: "Monterrey", country: "Mexico", continent: "north_america", lat: 25.6866, lon: -100.3161 },
    { name: "Guadalajara", country: "Mexico", continent: "north_america", lat: 20.6597, lon: -103.3496 },
    { name: "Mexico City", country: "Mexico", continent: "north_america", lat: 19.4326, lon: -99.1332 },
    { name: "Puebla", country: "Mexico", continent: "north_america", lat: 19.0414, lon: -98.2063 },
    { name: "Veracruz", country: "Mexico", continent: "north_america", lat: 19.1738, lon: -96.1342 },
    { name: "Cancun", country: "Mexico", continent: "north_america", lat: 21.1619, lon: -86.8515 },
    { name: "Havana", country: "Cuba", continent: "north_america", lat: 23.1136, lon: -82.3666 },
    { name: "Santo Domingo", country: "Dominican Republic", continent: "north_america", lat: 18.4861, lon: -69.9312 },
    { name: "San Juan", country: "Puerto Rico", continent: "north_america", lat: 18.4655, lon: -66.1057 },
    { name: "Kingston", country: "Jamaica", continent: "north_america", lat: 17.9710, lon: -76.7926 },
    { name: "Port-au-Prince", country: "Haiti", continent: "north_america", lat: 18.5944, lon: -72.3074 },
    { name: "Nassau", country: "Bahamas", continent: "north_america", lat: 25.0443, lon: -77.3504 },
    
    // Amérique Centrale
    { name: "Guatemala City", country: "Guatemala", continent: "south_america", lat: 14.6349, lon: -90.5069 },
    { name: "San Salvador", country: "El Salvador", continent: "south_america", lat: 13.6929, lon: -89.2182 },
    { name: "Tegucigalpa", country: "Honduras", continent: "south_america", lat: 14.0723, lon: -87.1921 },
    { name: "Managua", country: "Nicaragua", continent: "south_america", lat: 12.1364, lon: -86.2514 },
    { name: "San Jose", country: "Costa Rica", continent: "south_america", lat: 9.9281, lon: -84.0907 },
    { name: "Panama City", country: "Panama", continent: "south_america", lat: 8.9824, lon: -79.5199 },
    
    // Amérique du Sud - Plus de villes
    { name: "Caracas", country: "Venezuela", continent: "south_america", lat: 10.4806, lon: -66.9036 },
    { name: "Maracaibo", country: "Venezuela", continent: "south_america", lat: 10.6427, lon: -71.6125 },
    { name: "Bogota", country: "Colombia", continent: "south_america", lat: 4.7110, lon: -74.0721 },
    { name: "Medellin", country: "Colombia", continent: "south_america", lat: 6.2476, lon: -75.5658 },
    { name: "Cali", country: "Colombia", continent: "south_america", lat: 3.4516, lon: -76.5320 },
    { name: "Quito", country: "Ecuador", continent: "south_america", lat: -0.1807, lon: -78.4678 },
    { name: "Guayaquil", country: "Ecuador", continent: "south_america", lat: -2.1700, lon: -79.9224 },
    { name: "Lima", country: "Peru", continent: "south_america", lat: -12.0464, lon: -77.0428 },
    { name: "Arequipa", country: "Peru", continent: "south_america", lat: -16.4090, lon: -71.5375 },
    { name: "Cusco", country: "Peru", continent: "south_america", lat: -13.5319, lon: -71.9675 },
    { name: "La Paz", country: "Bolivia", continent: "south_america", lat: -16.5000, lon: -68.1500 },
    { name: "Santa Cruz", country: "Bolivia", continent: "south_america", lat: -17.7833, lon: -63.1821 },
    { name: "Santiago", country: "Chile", continent: "south_america", lat: -33.4489, lon: -70.6693 },
    { name: "Valparaíso", country: "Chile", continent: "south_america", lat: -33.0458, lon: -71.6197 },
    { name: "Buenos Aires", country: "Argentina", continent: "south_america", lat: -34.6037, lon: -58.3816 },
    { name: "Córdoba", country: "Argentina", continent: "south_america", lat: -31.4201, lon: -64.1888 },
    { name: "Mendoza", country: "Argentina", continent: "south_america", lat: -32.8895, lon: -68.8458 },
    { name: "Rosario", country: "Argentina", continent: "south_america", lat: -32.9442, lon: -60.6505 },
    { name: "Montevideo", country: "Uruguay", continent: "south_america", lat: -34.9011, lon: -56.1645 },
    { name: "Asunción", country: "Paraguay", continent: "south_america", lat: -25.2637, lon: -57.5759 },
    { name: "São Paulo", country: "Brazil", continent: "south_america", lat: -23.5505, lon: -46.6333 },
    { name: "Rio de Janeiro", country: "Brazil", continent: "south_america", lat: -22.9068, lon: -43.1729 },
    { name: "Brasília", country: "Brazil", continent: "south_america", lat: -15.8267, lon: -47.9218 },
    { name: "Salvador", country: "Brazil", continent: "south_america", lat: -12.9714, lon: -38.5014 },
    { name: "Fortaleza", country: "Brazil", continent: "south_america", lat: -3.7319, lon: -38.5267 },
    { name: "Recife", country: "Brazil", continent: "south_america", lat: -8.0476, lon: -34.8770 },
    { name: "Manaus", country: "Brazil", continent: "south_america", lat: -3.1190, lon: -60.0217 },
    { name: "Belém", country: "Brazil", continent: "south_america", lat: -1.4558, lon: -48.4902 },
    { name: "Porto Alegre", country: "Brazil", continent: "south_america", lat: -30.0346, lon: -51.2177 },
    { name: "Curitiba", country: "Brazil", continent: "south_america", lat: -25.4284, lon: -49.2733 },
    
    // Europe - Beaucoup plus de villes
    { name: "Reykjavik", country: "Iceland", continent: "europe", lat: 64.1466, lon: -21.9426 },
    { name: "London", country: "UK", continent: "europe", lat: 51.5074, lon: -0.1278 },
    { name: "Manchester", country: "UK", continent: "europe", lat: 53.4808, lon: -2.2426 },
    { name: "Birmingham", country: "UK", continent: "europe", lat: 52.4862, lon: -1.8904 },
    { name: "Glasgow", country: "UK", continent: "europe", lat: 55.8642, lon: -4.2518 },
    { name: "Edinburgh", country: "UK", continent: "europe", lat: 55.9533, lon: -3.1883 },
    { name: "Liverpool", country: "UK", continent: "europe", lat: 53.4084, lon: -2.9916 },
    { name: "Belfast", country: "UK", continent: "europe", lat: 54.5973, lon: -5.9301 },
    { name: "Dublin", country: "Ireland", continent: "europe", lat: 53.3498, lon: -6.2603 },
    { name: "Cork", country: "Ireland", continent: "europe", lat: 51.8985, lon: -8.4756 },
    { name: "Paris", country: "France", continent: "europe", lat: 48.8566, lon: 2.3522 },
    { name: "Lyon", country: "France", continent: "europe", lat: 45.7640, lon: 4.8357 },
    { name: "Marseille", country: "France", continent: "europe", lat: 43.2965, lon: 5.3698 },
    { name: "Toulouse", country: "France", continent: "europe", lat: 43.6047, lon: 1.4442 },
    { name: "Nice", country: "France", continent: "europe", lat: 43.7102, lon: 7.2620 },
    { name: "Bordeaux", country: "France", continent: "europe", lat: 44.8378, lon: -0.5792 },
    { name: "Lille", country: "France", continent: "europe", lat: 50.6292, lon: 3.0573 },
    { name: "Strasbourg", country: "France", continent: "europe", lat: 48.5734, lon: 7.7521 },
    { name: "Madrid", country: "Spain", continent: "europe", lat: 40.4168, lon: -3.7038 },
    { name: "Barcelona", country: "Spain", continent: "europe", lat: 41.3851, lon: 2.1734 },
    { name: "Valencia", country: "Spain", continent: "europe", lat: 39.4699, lon: -0.3763 },
    { name: "Seville", country: "Spain", continent: "europe", lat: 37.3891, lon: -5.9845 },
    { name: "Bilbao", country: "Spain", continent: "europe", lat: 43.2630, lon: -2.9350 },
    { name: "Lisbon", country: "Portugal", continent: "europe", lat: 38.7223, lon: -9.1393 },
    { name: "Porto", country: "Portugal", continent: "europe", lat: 41.1579, lon: -8.6291 },
    { name: "Rome", country: "Italy", continent: "europe", lat: 41.9028, lon: 12.4964 },
    { name: "Milan", country: "Italy", continent: "europe", lat: 45.4642, lon: 9.1900 },
    { name: "Naples", country: "Italy", continent: "europe", lat: 40.8518, lon: 14.2681 },
    { name: "Turin", country: "Italy", continent: "europe", lat: 45.0703, lon: 7.6869 },
    { name: "Florence", country: "Italy", continent: "europe", lat: 43.7696, lon: 11.2558 },
    { name: "Venice", country: "Italy", continent: "europe", lat: 45.4408, lon: 12.3155 },
    { name: "Bologna", country: "Italy", continent: "europe", lat: 44.4949, lon: 11.3426 },
    { name: "Palermo", country: "Italy", continent: "europe", lat: 38.1157, lon: 13.3613 },
    { name: "Berlin", country: "Germany", continent: "europe", lat: 52.5200, lon: 13.4050 },
    { name: "Hamburg", country: "Germany", continent: "europe", lat: 53.5511, lon: 9.9937 },
    { name: "Munich", country: "Germany", continent: "europe", lat: 48.1351, lon: 11.5820 },
    { name: "Cologne", country: "Germany", continent: "europe", lat: 50.9375, lon: 6.9603 },
    { name: "Frankfurt", country: "Germany", continent: "europe", lat: 50.1109, lon: 8.6821 },
    { name: "Stuttgart", country: "Germany", continent: "europe", lat: 48.7758, lon: 9.1829 },
    { name: "Düsseldorf", country: "Germany", continent: "europe", lat: 51.2277, lon: 6.7735 },
    { name: "Leipzig", country: "Germany", continent: "europe", lat: 51.3397, lon: 12.3731 },
    { name: "Dortmund", country: "Germany", continent: "europe", lat: 51.5136, lon: 7.4653 },
    { name: "Amsterdam", country: "Netherlands", continent: "europe", lat: 52.3676, lon: 4.9041 },
    { name: "Rotterdam", country: "Netherlands", continent: "europe", lat: 51.9244, lon: 4.4777 },
    { name: "Utrecht", country: "Netherlands", continent: "europe", lat: 52.0907, lon: 5.1214 },
    { name: "Brussels", country: "Belgium", continent: "europe", lat: 50.8503, lon: 4.3517 },
    { name: "Antwerp", country: "Belgium", continent: "europe", lat: 51.2194, lon: 4.4025 },
    { name: "Ghent", country: "Belgium", continent: "europe", lat: 51.0543, lon: 3.7174 },
    { name: "Zurich", country: "Switzerland", continent: "europe", lat: 47.3769, lon: 8.5417 },
    { name: "Geneva", country: "Switzerland", continent: "europe", lat: 46.2044, lon: 6.1432 },
    { name: "Basel", country: "Switzerland", continent: "europe", lat: 47.5596, lon: 7.5886 },
    { name: "Bern", country: "Switzerland", continent: "europe", lat: 46.9480, lon: 7.4474 },
    { name: "Vienna", country: "Austria", continent: "europe", lat: 48.2082, lon: 16.3738 },
    { name: "Salzburg", country: "Austria", continent: "europe", lat: 47.8095, lon: 13.0550 },
    { name: "Innsbruck", country: "Austria", continent: "europe", lat: 47.2692, lon: 11.4041 },
    { name: "Prague", country: "Czech Republic", continent: "europe", lat: 50.0755, lon: 14.4378 },
    { name: "Brno", country: "Czech Republic", continent: "europe", lat: 49.1951, lon: 16.6068 },
    { name: "Warsaw", country: "Poland", continent: "europe", lat: 52.2297, lon: 21.0122 },
    { name: "Krakow", country: "Poland", continent: "europe", lat: 50.0647, lon: 19.9450 },
    { name: "Gdansk", country: "Poland", continent: "europe", lat: 54.3520, lon: 18.6466 },
    { name: "Budapest", country: "Hungary", continent: "europe", lat: 47.4979, lon: 19.0402 },
    { name: "Bucharest", country: "Romania", continent: "europe", lat: 44.4268, lon: 26.1025 },
    { name: "Sofia", country: "Bulgaria", continent: "europe", lat: 42.6977, lon: 23.3219 },
    { name: "Belgrade", country: "Serbia", continent: "europe", lat: 44.7866, lon: 20.4489 },
    { name: "Zagreb", country: "Croatia", continent: "europe", lat: 45.8150, lon: 15.9819 },
    { name: "Ljubljana", country: "Slovenia", continent: "europe", lat: 46.0569, lon: 14.5058 },
    { name: "Bratislava", country: "Slovakia", continent: "europe", lat: 48.1486, lon: 17.1077 },
    { name: "Vilnius", country: "Lithuania", continent: "europe", lat: 54.6872, lon: 25.2797 },
    { name: "Riga", country: "Latvia", continent: "europe", lat: 56.9496, lon: 24.1052 },
    { name: "Tallinn", country: "Estonia", continent: "europe", lat: 59.4370, lon: 24.7536 },
    { name: "Helsinki", country: "Finland", continent: "europe", lat: 60.1699, lon: 24.9384 },
    { name: "Tampere", country: "Finland", continent: "europe", lat: 61.4978, lon: 23.7610 },
    { name: "Turku", country: "Finland", continent: "europe", lat: 60.4518, lon: 22.2666 },
    { name: "Stockholm", country: "Sweden", continent: "europe", lat: 59.3293, lon: 18.0686 },
    { name: "Gothenburg", country: "Sweden", continent: "europe", lat: 57.7089, lon: 11.9746 },
    { name: "Malmö", country: "Sweden", continent: "europe", lat: 55.6050, lon: 13.0038 },
    { name: "Oslo", country: "Norway", continent: "europe", lat: 59.9139, lon: 10.7522 },
    { name: "Bergen", country: "Norway", continent: "europe", lat: 60.3913, lon: 5.3221 },
    { name: "Trondheim", country: "Norway", continent: "europe", lat: 63.4305, lon: 10.3951 },
    { name: "Copenhagen", country: "Denmark", continent: "europe", lat: 55.6761, lon: 12.5683 },
    { name: "Aarhus", country: "Denmark", continent: "europe", lat: 56.1629, lon: 10.2039 },
    { name: "Athens", country: "Greece", continent: "europe", lat: 37.9838, lon: 23.7275 },
    { name: "Thessaloniki", country: "Greece", continent: "europe", lat: 40.6401, lon: 22.9444 },
    { name: "Istanbul", country: "Turkey", continent: "asia", lat: 41.0082, lon: 28.9784 },
    { name: "Ankara", country: "Turkey", continent: "asia", lat: 39.9334, lon: 32.8597 },
    { name: "Izmir", country: "Turkey", continent: "asia", lat: 38.4192, lon: 27.1287 },
    { name: "Antalya", country: "Turkey", continent: "asia", lat: 36.8969, lon: 30.7133 },
    
    // Afrique - Beaucoup plus de villes
    { name: "Cairo", country: "Egypt", continent: "africa", lat: 30.0444, lon: 31.2357 },
    { name: "Alexandria", country: "Egypt", continent: "africa", lat: 31.2001, lon: 29.9187 },
    { name: "Luxor", country: "Egypt", continent: "africa", lat: 25.6872, lon: 32.6396 },
    { name: "Casablanca", country: "Morocco", continent: "africa", lat: 33.5731, lon: -7.5898 },
    { name: "Marrakech", country: "Morocco", continent: "africa", lat: 31.6295, lon: -7.9811 },
    { name: "Rabat", country: "Morocco", continent: "africa", lat: 33.9716, lon: -6.8498 },
    { name: "Tangier", country: "Morocco", continent: "africa", lat: 35.7595, lon: -5.8340 },
    { name: "Tunis", country: "Tunisia", continent: "africa", lat: 36.8065, lon: 10.1815 },
    { name: "Algiers", country: "Algeria", continent: "africa", lat: 36.7538, lon: 3.0588 },
    { name: "Oran", country: "Algeria", continent: "africa", lat: 35.6971, lon: -0.6337 },
    { name: "Tripoli", country: "Libya", continent: "africa", lat: 32.8872, lon: 13.1913 },
    { name: "Dakar", country: "Senegal", continent: "africa", lat: 14.7167, lon: -17.4677 },
    { name: "Bamako", country: "Mali", continent: "africa", lat: 12.6392, lon: -8.0029 },
    { name: "Ouagadougou", country: "Burkina Faso", continent: "africa", lat: 12.3714, lon: -1.5197 },
    { name: "Abidjan", country: "Côte d'Ivoire", continent: "africa", lat: 5.3599, lon: -4.0083 },
    { name: "Accra", country: "Ghana", continent: "africa", lat: 5.6037, lon: -0.1870 },
    { name: "Lagos", country: "Nigeria", continent: "africa", lat: 6.5244, lon: 3.3792 },
    { name: "Abuja", country: "Nigeria", continent: "africa", lat: 9.0765, lon: 7.3986 },
    { name: "Kano", country: "Nigeria", continent: "africa", lat: 12.0022, lon: 8.5920 },
    { name: "Port Harcourt", country: "Nigeria", continent: "africa", lat: 4.8156, lon: 7.0498 },
    { name: "Yaoundé", country: "Cameroon", continent: "africa", lat: 3.8480, lon: 11.5021 },
    { name: "Douala", country: "Cameroon", continent: "africa", lat: 4.0511, lon: 9.7679 },
    { name: "Kinshasa", country: "DRC", continent: "africa", lat: -4.4419, lon: 15.2663 },
    { name: "Lubumbashi", country: "DRC", continent: "africa", lat: -11.6876, lon: 27.5026 },
    { name: "Brazzaville", country: "Congo", continent: "africa", lat: -4.2634, lon: 15.2429 },
    { name: "Addis Ababa", country: "Ethiopia", continent: "africa", lat: 9.0320, lon: 38.7469 },
    { name: "Nairobi", country: "Kenya", continent: "africa", lat: -1.2921, lon: 36.8219 },
    { name: "Mombasa", country: "Kenya", continent: "africa", lat: -4.0435, lon: 39.6682 },
    { name: "Kampala", country: "Uganda", continent: "africa", lat: 0.3476, lon: 32.5825 },
    { name: "Dar es Salaam", country: "Tanzania", continent: "africa", lat: -6.7924, lon: 39.2083 },
    { name: "Dodoma", country: "Tanzania", continent: "africa", lat: -6.1630, lon: 35.7516 },
    { name: "Kigali", country: "Rwanda", continent: "africa", lat: -1.9441, lon: 30.0619 },
    { name: "Bujumbura", country: "Burundi", continent: "africa", lat: -3.3614, lon: 29.3599 },
    { name: "Lusaka", country: "Zambia", continent: "africa", lat: -15.3875, lon: 28.3228 },
    { name: "Harare", country: "Zimbabwe", continent: "africa", lat: -17.8252, lon: 31.0335 },
    { name: "Maputo", country: "Mozambique", continent: "africa", lat: -25.9692, lon: 32.5732 },
    { name: "Antananarivo", country: "Madagascar", continent: "africa", lat: -18.8792, lon: 47.5079 },
    { name: "Johannesburg", country: "South Africa", continent: "africa", lat: -26.2041, lon: 28.0473 },
    { name: "Cape Town", country: "South Africa", continent: "africa", lat: -33.9249, lon: 18.4241 },
    { name: "Durban", country: "South Africa", continent: "africa", lat: -29.8587, lon: 31.0218 },
    { name: "Pretoria", country: "South Africa", continent: "africa", lat: -25.7479, lon: 28.2293 },
    { name: "Port Elizabeth", country: "South Africa", continent: "africa", lat: -33.9608, lon: 25.6022 },
    { name: "Bloemfontein", country: "South Africa", continent: "africa", lat: -29.0852, lon: 26.1596 },
    { name: "Windhoek", country: "Namibia", continent: "africa", lat: -22.5609, lon: 17.0658 },
    { name: "Gaborone", country: "Botswana", continent: "africa", lat: -24.6282, lon: 25.9231 },
    
    // Asie - Beaucoup plus de villes
    { name: "Moscow", country: "Russia", continent: "asia", lat: 55.7558, lon: 37.6173 },
    { name: "Saint Petersburg", country: "Russia", continent: "asia", lat: 59.9343, lon: 30.3351 },
    { name: "Novosibirsk", country: "Russia", continent: "asia", lat: 55.0084, lon: 82.9357 },
    { name: "Yekaterinburg", country: "Russia", continent: "asia", lat: 56.8389, lon: 60.6057 },
    { name: "Kazan", country: "Russia", continent: "asia", lat: 55.8304, lon: 49.0661 },
    { name: "Sochi", country: "Russia", continent: "asia", lat: 43.5855, lon: 39.7231 },
    { name: "Vladivostok", country: "Russia", continent: "asia", lat: 43.1155, lon: 131.8855 },
    { name: "Dubai", country: "UAE", continent: "asia", lat: 25.2048, lon: 55.2708 },
    { name: "Abu Dhabi", country: "UAE", continent: "asia", lat: 24.4539, lon: 54.3773 },
    { name: "Riyadh", country: "Saudi Arabia", continent: "asia", lat: 24.7136, lon: 46.6753 },
    { name: "Jeddah", country: "Saudi Arabia", continent: "asia", lat: 21.4858, lon: 39.1925 },
    { name: "Mecca", country: "Saudi Arabia", continent: "asia", lat: 21.3891, lon: 39.8579 },
    { name: "Dammam", country: "Saudi Arabia", continent: "asia", lat: 26.4207, lon: 50.0888 },
    { name: "Kuwait City", country: "Kuwait", continent: "asia", lat: 29.3759, lon: 47.9774 },
    { name: "Manama", country: "Bahrain", continent: "asia", lat: 26.2285, lon: 50.5860 },
    { name: "Doha", country: "Qatar", continent: "asia", lat: 25.2854, lon: 51.5310 },
    { name: "Muscat", country: "Oman", continent: "asia", lat: 23.5880, lon: 58.3829 },
    { name: "Sana'a", country: "Yemen", continent: "asia", lat: 15.3694, lon: 44.1910 },
    { name: "Amman", country: "Jordan", continent: "asia", lat: 31.9454, lon: 35.9284 },
    { name: "Jerusalem", country: "Israel", continent: "asia", lat: 31.7683, lon: 35.2137 },
    { name: "Tel Aviv", country: "Israel", continent: "asia", lat: 32.0853, lon: 34.7818 },
    { name: "Beirut", country: "Lebanon", continent: "asia", lat: 33.8938, lon: 35.5018 },
    { name: "Damascus", country: "Syria", continent: "asia", lat: 33.5138, lon: 36.2765 },
    { name: "Baghdad", country: "Iraq", continent: "asia", lat: 33.3152, lon: 44.3661 },
    { name: "Basra", country: "Iraq", continent: "asia", lat: 30.5258, lon: 47.7733 },
    { name: "Tehran", country: "Iran", continent: "asia", lat: 35.6892, lon: 51.3890 },
    { name: "Mashhad", country: "Iran", continent: "asia", lat: 36.2605, lon: 59.6168 },
    { name: "Isfahan", country: "Iran", continent: "asia", lat: 32.6539, lon: 51.6660 },
    { name: "Tabriz", country: "Iran", continent: "asia", lat: 38.0962, lon: 46.2738 },
    { name: "Kabul", country: "Afghanistan", continent: "asia", lat: 34.5553, lon: 69.2075 },
    { name: "Islamabad", country: "Pakistan", continent: "asia", lat: 33.6844, lon: 73.0479 },
    { name: "Karachi", country: "Pakistan", continent: "asia", lat: 24.8607, lon: 67.0011 },
    { name: "Lahore", country: "Pakistan", continent: "asia", lat: 31.5497, lon: 74.3436 },
    { name: "Rawalpindi", country: "Pakistan", continent: "asia", lat: 33.5651, lon: 73.0169 },
    { name: "New Delhi", country: "India", continent: "asia", lat: 28.6139, lon: 77.2090 },
    { name: "Mumbai", country: "India", continent: "asia", lat: 19.0760, lon: 72.8777 },
    { name: "Bangalore", country: "India", continent: "asia", lat: 12.9716, lon: 77.5946 },
    { name: "Chennai", country: "India", continent: "asia", lat: 13.0827, lon: 80.2707 },
    { name: "Kolkata", country: "India", continent: "asia", lat: 22.5726, lon: 88.3639 },
    { name: "Hyderabad", country: "India", continent: "asia", lat: 17.3850, lon: 78.4867 },
    { name: "Ahmedabad", country: "India", continent: "asia", lat: 23.0225, lon: 72.5714 },
    { name: "Pune", country: "India", continent: "asia", lat: 18.5204, lon: 73.8567 },
    { name: "Jaipur", country: "India", continent: "asia", lat: 26.9124, lon: 75.7873 },
    { name: "Lucknow", country: "India", continent: "asia", lat: 26.8467, lon: 80.9462 },
    { name: "Kanpur", country: "India", continent: "asia", lat: 26.4499, lon: 80.3319 },
    { name: "Nagpur", country: "India", continent: "asia", lat: 21.1458, lon: 79.0882 },
    { name: "Indore", country: "India", continent: "asia", lat: 22.7196, lon: 75.8577 },
    { name: "Thiruvananthapuram", country: "India", continent: "asia", lat: 8.5241, lon: 76.9366 },
    { name: "Colombo", country: "Sri Lanka", continent: "asia", lat: 6.9271, lon: 79.8612 },
    { name: "Kathmandu", country: "Nepal", continent: "asia", lat: 27.7172, lon: 85.3240 },
    { name: "Thimphu", country: "Bhutan", continent: "asia", lat: 27.4728, lon: 89.6390 },
    { name: "Dhaka", country: "Bangladesh", continent: "asia", lat: 23.8103, lon: 90.4125 },
    { name: "Chittagong", country: "Bangladesh", continent: "asia", lat: 22.3569, lon: 91.7832 },
    { name: "Yangon", country: "Myanmar", continent: "asia", lat: 16.8409, lon: 96.1735 },
    { name: "Mandalay", country: "Myanmar", continent: "asia", lat: 21.9588, lon: 96.0891 },
    { name: "Bangkok", country: "Thailand", continent: "asia", lat: 13.7563, lon: 100.5018 },
    { name: "Chiang Mai", country: "Thailand", continent: "asia", lat: 18.7883, lon: 98.9853 },
    { name: "Phuket", country: "Thailand", continent: "asia", lat: 7.8804, lon: 98.3923 },
    { name: "Ho Chi Minh City", country: "Vietnam", continent: "asia", lat: 10.8231, lon: 106.6297 },
    { name: "Hanoi", country: "Vietnam", continent: "asia", lat: 21.0278, lon: 105.8342 },
    { name: "Da Nang", country: "Vietnam", continent: "asia", lat: 16.0544, lon: 108.2022 },
    { name: "Phnom Penh", country: "Cambodia", continent: "asia", lat: 11.5564, lon: 104.9282 },
    { name: "Siem Reap", country: "Cambodia", continent: "asia", lat: 13.3618, lon: 103.8601 },
    { name: "Vientiane", country: "Laos", continent: "asia", lat: 17.9757, lon: 102.6331 },
    { name: "Singapore", country: "Singapore", continent: "asia", lat: 1.3521, lon: 103.8198 },
    { name: "Kuala Lumpur", country: "Malaysia", continent: "asia", lat: 3.1390, lon: 101.6869 },
    { name: "Penang", country: "Malaysia", continent: "asia", lat: 5.4149, lon: 100.3298 },
    { name: "Johor Bahru", country: "Malaysia", continent: "asia", lat: 1.4927, lon: 103.7414 },
    { name: "Jakarta", country: "Indonesia", continent: "asia", lat: -6.2088, lon: 106.8456 },
    { name: "Surabaya", country: "Indonesia", continent: "asia", lat: -7.2575, lon: 112.7521 },
    { name: "Bandung", country: "Indonesia", continent: "asia", lat: -6.9175, lon: 107.6191 },
    { name: "Bali", country: "Indonesia", continent: "asia", lat: -8.4095, lon: 115.1889 },
    { name: "Medan", country: "Indonesia", continent: "asia", lat: 3.5952, lon: 98.6722 },
    { name: "Makassar", country: "Indonesia", continent: "asia", lat: -5.1477, lon: 119.4327 },
    { name: "Manila", country: "Philippines", continent: "asia", lat: 14.5995, lon: 120.9842 },
    { name: "Cebu City", country: "Philippines", continent: "asia", lat: 10.3157, lon: 123.8854 },
    { name: "Davao City", country: "Philippines", continent: "asia", lat: 7.1907, lon: 125.4553 },
    { name: "Quezon City", country: "Philippines", continent: "asia", lat: 14.6760, lon: 121.0437 },
    { name: "Beijing", country: "China", continent: "asia", lat: 39.9042, lon: 116.4074 },
    { name: "Shanghai", country: "China", continent: "asia", lat: 31.2304, lon: 121.4737 },
    { name: "Guangzhou", country: "China", continent: "asia", lat: 23.1291, lon: 113.2644 },
    { name: "Shenzhen", country: "China", continent: "asia", lat: 22.5431, lon: 114.0579 },
    { name: "Hong Kong", country: "China", continent: "asia", lat: 22.3193, lon: 114.1694 },
    { name: "Chengdu", country: "China", continent: "asia", lat: 30.5728, lon: 104.0668 },
    { name: "Chongqing", country: "China", continent: "asia", lat: 29.5630, lon: 106.5516 },
    { name: "Wuhan", country: "China", continent: "asia", lat: 30.5928, lon: 114.3055 },
    { name: "Xi'an", country: "China", continent: "asia", lat: 34.3416, lon: 108.9398 },
    { name: "Hangzhou", country: "China", continent: "asia", lat: 30.2741, lon: 120.1551 },
    { name: "Nanjing", country: "China", continent: "asia", lat: 32.0603, lon: 118.7969 },
    { name: "Shenyang", country: "China", continent: "asia", lat: 41.8057, lon: 123.4315 },
    { name: "Harbin", country: "China", continent: "asia", lat: 45.8038, lon: 126.5350 },
    { name: "Dalian", country: "China", continent: "asia", lat: 38.9140, lon: 121.6147 },
    { name: "Qingdao", country: "China", continent: "asia", lat: 36.0671, lon: 120.3826 },
    { name: "Tianjin", country: "China", continent: "asia", lat: 39.3434, lon: 117.3616 },
    { name: "Macau", country: "China", continent: "asia", lat: 22.1987, lon: 113.5439 },
    { name: "Taipei", country: "Taiwan", continent: "asia", lat: 25.0330, lon: 121.5654 },
    { name: "Kaohsiung", country: "Taiwan", continent: "asia", lat: 22.6273, lon: 120.3014 },
    { name: "Taichung", country: "Taiwan", continent: "asia", lat: 24.1477, lon: 120.6736 },
    { name: "Tokyo", country: "Japan", continent: "asia", lat: 35.6762, lon: 139.6503 },
    { name: "Osaka", country: "Japan", continent: "asia", lat: 34.6937, lon: 135.5023 },
    { name: "Kyoto", country: "Japan", continent: "asia", lat: 35.0116, lon: 135.7681 },
    { name: "Yokohama", country: "Japan", continent: "asia", lat: 35.4437, lon: 139.6380 },
    { name: "Nagoya", country: "Japan", continent: "asia", lat: 35.1815, lon: 136.9066 },
    { name: "Sapporo", country: "Japan", continent: "asia", lat: 43.0618, lon: 141.3545 },
    { name: "Fukuoka", country: "Japan", continent: "asia", lat: 33.5902, lon: 130.4017 },
    { name: "Hiroshima", country: "Japan", continent: "asia", lat: 34.3853, lon: 132.4553 },
    { name: "Seoul", country: "South Korea", continent: "asia", lat: 37.5665, lon: 126.9780 },
    { name: "Busan", country: "South Korea", continent: "asia", lat: 35.1796, lon: 129.0756 },
    { name: "Incheon", country: "South Korea", continent: "asia", lat: 37.4563, lon: 126.7052 },
    { name: "Daegu", country: "South Korea", continent: "asia", lat: 35.8714, lon: 128.6014 },
    { name: "Daejeon", country: "South Korea", continent: "asia", lat: 36.3504, lon: 127.3845 },
    { name: "Ulsan", country: "South Korea", continent: "asia", lat: 35.5384, lon: 129.3114 },
    { name: "Pyongyang", country: "North Korea", continent: "asia", lat: 39.0392, lon: 125.7625 },
    { name: "Ulaanbaatar", country: "Mongolia", continent: "asia", lat: 47.8864, lon: 106.9057 },
    
    // Océanie
    { name: "Perth", country: "Australia", continent: "oceania", lat: -31.9505, lon: 115.8605 },
    { name: "Adelaide", country: "Australia", continent: "oceania", lat: -34.9285, lon: 138.6007 },
    { name: "Melbourne", country: "Australia", continent: "oceania", lat: -37.8136, lon: 144.9631 },
    { name: "Sydney", country: "Australia", continent: "oceania", lat: -33.8688, lon: 151.2093 },
    { name: "Brisbane", country: "Australia", continent: "oceania", lat: -27.4698, lon: 153.0251 },
    { name: "Canberra", country: "Australia", continent: "oceania", lat: -35.2809, lon: 149.1300 },
    { name: "Hobart", country: "Australia", continent: "oceania", lat: -42.8821, lon: 147.3272 },
    { name: "Darwin", country: "Australia", continent: "oceania", lat: -12.4634, lon: 130.8456 },
    { name: "Cairns", country: "Australia", continent: "oceania", lat: -16.9186, lon: 145.7781 },
    { name: "Gold Coast", country: "Australia", continent: "oceania", lat: -28.0167, lon: 153.4000 },
    { name: "Wellington", country: "New Zealand", continent: "oceania", lat: -41.2865, lon: 174.7762 },
    { name: "Auckland", country: "New Zealand", continent: "oceania", lat: -36.8485, lon: 174.7633 },
    { name: "Christchurch", country: "New Zealand", continent: "oceania", lat: -43.5321, lon: 172.6362 },
    { name: "Hamilton", country: "New Zealand", continent: "oceania", lat: -37.7870, lon: 175.2793 },
    { name: "Dunedin", country: "New Zealand", continent: "oceania", lat: -45.8788, lon: 170.5028 },
    { name: "Suva", country: "Fiji", continent: "oceania", lat: -18.1248, lon: 178.4501 },
    { name: "Port Moresby", country: "Papua New Guinea", continent: "oceania", lat: -9.4438, lon: 147.1803 },
    { name: "Nouméa", country: "New Caledonia", continent: "oceania", lat: -22.2558, lon: 166.4505 },
    { name: "Honolulu", country: "USA", continent: "oceania", lat: 21.3069, lon: -157.8583 },
    
    // Villes supplémentaires pour zones moins peuplées
    { name: "Reykjanesbær", country: "Iceland", continent: "europe", lat: 63.9981, lon: -22.5611 },
    { name: "Nuuk", country: "Greenland", continent: "north_america", lat: 64.1814, lon: -51.6941 },
    { name: "Whitehorse", country: "Canada", continent: "north_america", lat: 60.7212, lon: -135.0568 },
    { name: "Yellowknife", country: "Canada", continent: "north_america", lat: 62.4540, lon: -114.3718 },
    { name: "Iqaluit", country: "Canada", continent: "north_america", lat: 63.7467, lon: -68.5170 },
    { name: "Anadyr", country: "Russia", continent: "asia", lat: 64.7333, lon: 177.4833 },
    { name: "Magadan", country: "Russia", continent: "asia", lat: 59.5602, lon: 150.7986 },
    { name: "Petropavlovsk", country: "Russia", continent: "asia", lat: 53.0250, lon: 158.6500 },
    { name: "Ushuaia", country: "Argentina", continent: "south_america", lat: -54.8019, lon: -68.3030 },
    { name: "Punta Arenas", country: "Chile", continent: "south_america", lat: -53.1638, lon: -70.9171 },
    { name: "Stanley", country: "Falkland Islands", continent: "south_america", lat: -51.6934, lon: -57.8570 },
    { name: "Port-aux-Français", country: "French Southern Territories", continent: "antarctica", lat: -49.3499, lon: 70.2194 },
    { name: "McMurdo Station", country: "Antarctica", continent: "antarctica", lat: -77.8460, lon: 166.6763 }
  ];
  
  // Associer chaque hôpital à une ville
  const hospitalStats = hospitalGroups.map(([name, records], index) => {
    const avgBilling = d3.mean(records, d => d.BillingAmount);
    const patientCount = records.length;
    
    // Calculer le résultat dominant
    const resultsMap = d3.rollup(records, v => v.length, d => d.TestResults);
    const dominantResult = Array.from(resultsMap.entries()).reduce((a, b) => a[1] > b[1] ? a : b)[0];

    // Choisir une ville de manière circulaire
    const cityIndex = index % cities.length;
    const city = cities[cityIndex];
    
    // Ajouter un petit décalage aléatoire MAIS plus grand pour disperser
    const spread = 0.8; // ±0.8 degrés = environ 88km à l'équateur
    const lat = city.lat + (Math.random() * spread * 2 - spread);
    const lon = city.lon + (Math.random() * spread * 2 - spread);

    return {
      name,
      patientCount,
      avgBilling,
      dominantResult,
      city: city.name,
      country: city.country,
      continent: city.continent,
      coords: [lon, lat],
      graphic: null,
      originalSize: Math.min(Math.max(patientCount / 10, 8), 20) // Taille originale
    };
  });

  // Coordonnées de zoom par continent
  const continentZoomConfig = {
    "north_america": { center: [-100, 40], zoom: 3 },
    "south_america": { center: [-60, -20], zoom: 3 },
    "europe": { center: [15, 50], zoom: 3 },
    "africa": { center: [20, 0], zoom: 3 },
    "asia": { center: [100, 40], zoom: 2 },
    "oceania": { center: [140, -25], zoom: 3 }
  };

  // Filtrer les hôpitaux par continent si nécessaire
  const filteredHospitalStats = selectedContinent 
    ? hospitalStats.filter(h => h.continent === selectedContinent)
    : hospitalStats;
  
  // 2. Charger ArcGIS
  require([
    "esri/Map",
    "esri/views/MapView",
    "esri/Graphic",
    "esri/layers/GraphicsLayer",
    "esri/symbols/SimpleMarkerSymbol",
    "esri/geometry/Point",
    "esri/Color"
  ], (Map, MapView, Graphic, GraphicsLayer, SimpleMarkerSymbol, Point, Color) => {
    
    const container = document.getElementById(containerId);
    if (!container) return;

    // Créer la carte avec un fond clair
    const map = new Map({
      basemap: "gray-vector"
    });

    let view;
    
    // Configuration initiale de la vue
    if (selectedContinent && continentZoomConfig[selectedContinent]) {
      const config = continentZoomConfig[selectedContinent];
      view = new MapView({
        container: containerId,
        map: map,
        center: config.center,
        zoom: config.zoom,
        constraints: {
          minZoom: 1,
          maxZoom: 12
        },
        popup: {
          dockEnabled: true,
          dockOptions: {
            buttonEnabled: false,
            breakpoint: false
          }
        }
      });
    } else {
      view = new MapView({
        container: containerId,
        map: map,
        center: [20, 20], // Centre sur le monde
        zoom: 2, // Zoom plus large pour voir tout le monde
        constraints: {
          minZoom: 1,
          maxZoom: 12
        },
        popup: {
          dockEnabled: true,
          dockOptions: {
            buttonEnabled: false,
            breakpoint: false
          }
        }
      });
    }

    const graphicsLayer = new GraphicsLayer();
    map.add(graphicsLayer);

    // Variable pour suivre le marqueur survolé
    let hoveredHospital = null;
    let hoverTimeout;
    let popupOpen = false;

    // 3. Ajouter les marqueurs (seulement ceux filtrés)
    filteredHospitalStats.forEach(h => {
      const point = new Point({
        longitude: h.coords[0],
        latitude: h.coords[1]
      });

      const isSelected = h.name === selectedHospital;

      // Définir la couleur selon le résultat dominant
      let color;
      if (h.dominantResult === "Normal") {
        color = new Color([18, 185, 129, 0.9]); // Vert
      } else if (h.dominantResult === "Abnormal") {
        color = new Color([239, 68, 68, 0.9]); // Rouge
      } else {
        color = new Color([245, 158, 11, 0.9]); // Orange
      }

      // Si sélectionné, changer en bleu
      if (isSelected) {
        color = new Color([31, 111, 235, 1]); // Bleu
      }

      const symbol = new SimpleMarkerSymbol({
        color: color,
        size: h.originalSize,
        outline: {
          color: new Color([255, 255, 255, 0.8]),
          width: isSelected ? 3 : 1.5
        }
      });

      // Template du popup
      const popupTemplate = {
        title: `<strong>${h.name}</strong>`,
        content: `
          <div style="font-family: ui-sans-serif, system-ui, sans-serif; padding: 8px; max-width: 280px;">
            <div style="margin-bottom: 10px; color: #5a6b86; font-size: 13px;">
              <span style="display: block; margin-bottom: 4px;"> ${h.city}, ${h.country}</span>
              <span style="font-size: 11px; color: #94a3b8;">Localisation simulée</span>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px;">
              <div>
                <div style="font-size: 11px; color: #5a6b86; margin-bottom: 2px;">Patients</div>
                <div style="font-size: 18px; font-weight: 700; color: #1f6feb;">${h.patientCount}</div>
              </div>
              
              <div>
                <div style="font-size: 11px; color: #5a6b86; margin-bottom: 2px;">Facturation moy.</div>
                <div style="font-size: 18px; font-weight: 700; color: #12b981;">${Math.round(h.avgBilling).toLocaleString('fr-FR')} €</div>
              </div>
            </div>
            
            <div style="margin-bottom: 8px;">
              <div style="font-size: 11px; color: #5a6b86; margin-bottom: 4px;">Résultat dominant</div>
              <div style="
                display: inline-block;
                padding: 4px 10px;
                border-radius: 20px;
                font-size: 12px;
                font-weight: 600;
                color: ${h.dominantResult === 'Normal' ? '#12b981' : h.dominantResult === 'Abnormal' ? '#ef4444' : '#f59e0b'};
                background: ${h.dominantResult === 'Normal' ? 'rgba(18,185,129,0.1)' : h.dominantResult === 'Abnormal' ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)'};
              ">
                ${h.dominantResult}
              </div>
            </div>
            

          </div>
        `
      };

      // Créer le graphic
      const graphic = new Graphic({
        geometry: point,
        symbol: symbol,
        attributes: {
          name: h.name,
          patientCount: h.patientCount,
          avgBilling: h.avgBilling,
          dominantResult: h.dominantResult,
          city: h.city,
          country: h.country,
          continent: h.continent,
          originalSize: h.originalSize
        },
        popupTemplate: popupTemplate
      });

      // Stocker la référence
      h.graphic = graphic;
      graphicsLayer.add(graphic);
    });

    // 4. Gestion du survol avec effet de zoom
    view.on("pointer-move", (event) => {
      view.hitTest(event).then((response) => {
        const result = response.results.find(r => 
          r.graphic && r.graphic.attributes && r.graphic.attributes.name
        );
        
        if (result) {
          const graphic = result.graphic;
          const hospitalName = graphic.attributes.name;
          
          // Si c'est un nouvel hôpital survolé
          if (hoveredHospital !== hospitalName) {
            // Réinitialiser la taille du précédent
            if (hoveredHospital) {
              const prevHospital = filteredHospitalStats.find(h => h.name === hoveredHospital);
              if (prevHospital && prevHospital.graphic) {
                const prevColor = getOriginalColor(prevHospital.dominantResult, prevHospital.name === selectedHospital);
                prevHospital.graphic.symbol = new SimpleMarkerSymbol({
                  color: prevColor,
                  size: prevHospital.originalSize,
                  outline: {
                    color: new Color([255, 255, 255, 0.8]),
                    width: prevHospital.name === selectedHospital ? 3 : 1.5
                  }
                });
              }
            }
            
            // Agrandir le nouveau
            hoveredHospital = hospitalName;
            const currentHospital = filteredHospitalStats.find(h => h.name === hospitalName);
            if (currentHospital && currentHospital.graphic) {
              const currentColor = getOriginalColor(currentHospital.dominantResult, currentHospital.name === selectedHospital);
              const enlargedSize = currentHospital.originalSize * 1.8; // 80% plus grand
              
              currentHospital.graphic.symbol = new SimpleMarkerSymbol({
                color: currentColor,
                size: enlargedSize,
                outline: {
                  color: new Color([255, 255, 255, 1]),
                  width: currentHospital.name === selectedHospital ? 4 : 2.5
                }
              });
            }
          }
          
          // Gestion du popup
          clearTimeout(hoverTimeout);
          hoverTimeout = setTimeout(() => {
            if (!popupOpen) {
              view.popup.open({
                location: graphic.geometry,
                title: graphic.popupTemplate.title,
                content: graphic.popupTemplate.content
              });
              popupOpen = true;
            }
          }, 300);
          
        } else {
          // Pas de survol d'hôpital
          if (hoveredHospital) {
            const prevHospital = filteredHospitalStats.find(h => h.name === hoveredHospital);
            if (prevHospital && prevHospital.graphic) {
              const prevColor = getOriginalColor(prevHospital.dominantResult, prevHospital.name === selectedHospital);
              prevHospital.graphic.symbol = new SimpleMarkerSymbol({
                color: prevColor,
                size: prevHospital.originalSize,
                outline: {
                  color: new Color([255, 255, 255, 0.8]),
                  width: prevHospital.name === selectedHospital ? 3 : 1.5
                }
              });
            }
            hoveredHospital = null;
          }
          
          clearTimeout(hoverTimeout);
          if (popupOpen) {
            view.popup.close();
            popupOpen = false;
          }
        }
      });
    });

    // Fermer le popup quand la souris quitte la carte
    view.on("pointer-leave", () => {
      if (hoveredHospital) {
        const prevHospital = filteredHospitalStats.find(h => h.name === hoveredHospital);
        if (prevHospital && prevHospital.graphic) {
          const prevColor = getOriginalColor(prevHospital.dominantResult, prevHospital.name === selectedHospital);
          prevHospital.graphic.symbol = new SimpleMarkerSymbol({
            color: prevColor,
            size: prevHospital.originalSize,
            outline: {
              color: new Color([255, 255, 255, 0.8]),
              width: prevHospital.name === selectedHospital ? 3 : 1.5
            }
          });
        }
        hoveredHospital = null;
      }
      
      clearTimeout(hoverTimeout);
      if (popupOpen) {
        view.popup.close();
        popupOpen = false;
      }
    });

    // Fonction utilitaire pour obtenir la couleur originale
    function getOriginalColor(dominantResult, isSelected) {
      if (isSelected) {
        return new Color([31, 111, 235, 1]); // Bleu pour sélectionné
      }
      if (dominantResult === "Normal") {
        return new Color([18, 185, 129, 0.9]);
      } else if (dominantResult === "Abnormal") {
        return new Color([239, 68, 68, 0.9]);
      } else {
        return new Color([245, 158, 11, 0.9]);
      }
    }

    // 5. Interaction : Clic pour filtrer
    view.on("click", (event) => {
      view.hitTest(event).then((response) => {
        const result = response.results.find(r => 
          r.graphic && r.graphic.attributes && r.graphic.attributes.name
        );
        
        if (result) {
          const hospitalName = result.graphic.attributes.name;
          
          // Mettre à jour tous les marqueurs
          filteredHospitalStats.forEach(h => {
            if (h.graphic) {
              const isNowSelected = h.name === hospitalName;
              const color = getOriginalColor(h.dominantResult, isNowSelected);
              const currentSize = h.name === hoveredHospital ? h.originalSize * 1.8 : h.originalSize;
              
              h.graphic.symbol = new SimpleMarkerSymbol({
                color: color,
                size: currentSize,
                outline: {
                  color: new Color([255, 255, 255, isNowSelected ? 1 : 0.8]),
                  width: isNowSelected ? 3 : (h.name === hoveredHospital ? 2.5 : 1.5)
                }
              });
            }
          });
          
          // Centrer la vue
          const selectedHospital = filteredHospitalStats.find(h => h.name === hospitalName);
          if (selectedHospital) {
            view.goTo({
              center: [selectedHospital.coords[0], selectedHospital.coords[1]],
              zoom: 6
            }).catch(() => {});
          }
          
          // Appeler le callback
          onHospitalSelect(hospitalName);
          
        } else {
          // Clic en dehors → désélectionner
          filteredHospitalStats.forEach(h => {
            if (h.graphic) {
              const color = getOriginalColor(h.dominantResult, false);
              const currentSize = h.name === hoveredHospital ? h.originalSize * 1.8 : h.originalSize;
              
              h.graphic.symbol = new SimpleMarkerSymbol({
                color: color,
                size: currentSize,
                outline: {
                  color: new Color([255, 255, 255, 0.8]),
                  width: h.name === hoveredHospital ? 2.5 : 1.5
                }
              });
            }
          });
          
          onHospitalSelect(null);
        }
      });
    });

    // Désactiver l'ouverture auto du popup au clic
    view.popup.autoOpenEnabled = false;
  });
}