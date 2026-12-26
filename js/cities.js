// City | Country | IANA time zone | optional search alias. Offsets and DST come from the browser (Intl).
window.CITIES = `
Beijing|China|Asia/Shanghai
Shanghai|China|Asia/Shanghai
Guangzhou|China|Asia/Shanghai|canton
Shenzhen|China|Asia/Shanghai
Tokyo|Japan|Asia/Tokyo
Osaka|Japan|Asia/Tokyo
Seoul|South Korea|Asia/Seoul
Busan|South Korea|Asia/Seoul|pusan
Hong Kong|Hong Kong|Asia/Hong_Kong
Macau|Macau|Asia/Macau
Taipei|Taiwan|Asia/Taipei
Singapore|Singapore|Asia/Singapore
Bangkok|Thailand|Asia/Bangkok
Ho Chi Minh City|Vietnam|Asia/Ho_Chi_Minh|saigon
Hanoi|Vietnam|Asia/Ho_Chi_Minh
Jakarta|Indonesia|Asia/Jakarta
Bali|Indonesia|Asia/Makassar|denpasar
Manila|Philippines|Asia/Manila
Kuala Lumpur|Malaysia|Asia/Kuala_Lumpur
Yangon|Myanmar|Asia/Yangon|rangoon
Phnom Penh|Cambodia|Asia/Phnom_Penh
Mumbai|India|Asia/Kolkata|bombay
Delhi|India|Asia/Kolkata|new delhi
Bangalore|India|Asia/Kolkata|bengaluru
Chennai|India|Asia/Kolkata|madras
Kolkata|India|Asia/Kolkata|calcutta
Dhaka|Bangladesh|Asia/Dhaka
Karachi|Pakistan|Asia/Karachi
Lahore|Pakistan|Asia/Karachi
Islamabad|Pakistan|Asia/Karachi
Kathmandu|Nepal|Asia/Kathmandu
Colombo|Sri Lanka|Asia/Colombo
Dubai|UAE|Asia/Dubai
Abu Dhabi|UAE|Asia/Dubai
Doha|Qatar|Asia/Qatar
Kuwait City|Kuwait|Asia/Kuwait
Riyadh|Saudi Arabia|Asia/Riyadh
Tehran|Iran|Asia/Tehran
Baghdad|Iraq|Asia/Baghdad
Tashkent|Uzbekistan|Asia/Tashkent
Almaty|Kazakhstan|Asia/Almaty
London|United Kingdom|Europe/London|uk
Edinburgh|United Kingdom|Europe/London|scotland
Dublin|Ireland|Europe/Dublin
Lisbon|Portugal|Europe/Lisbon
Paris|France|Europe/Paris
Lyon|France|Europe/Paris
Berlin|Germany|Europe/Berlin
Munich|Germany|Europe/Berlin|münchen
Frankfurt|Germany|Europe/Berlin
Rome|Italy|Europe/Rome
Milan|Italy|Europe/Rome
Madrid|Spain|Europe/Madrid
Barcelona|Spain|Europe/Madrid
Amsterdam|Netherlands|Europe/Amsterdam
Brussels|Belgium|Europe/Brussels
Vienna|Austria|Europe/Vienna
Zurich|Switzerland|Europe/Zurich
Prague|Czech Republic|Europe/Prague
Warsaw|Poland|Europe/Warsaw
Budapest|Hungary|Europe/Budapest
Moscow|Russia|Europe/Moscow
St. Petersburg|Russia|Europe/Moscow
Istanbul|Turkey|Europe/Istanbul
Ankara|Turkey|Europe/Istanbul
Kiev|Ukraine|Europe/Kiev|kyiv
Bucharest|Romania|Europe/Bucharest
Athens|Greece|Europe/Athens
Sofia|Bulgaria|Europe/Sofia
Stockholm|Sweden|Europe/Stockholm
Oslo|Norway|Europe/Oslo
Copenhagen|Denmark|Europe/Copenhagen
Helsinki|Finland|Europe/Helsinki
New York|United States|America/New_York|nyc
Washington DC|United States|America/New_York
Boston|United States|America/New_York
Miami|United States|America/New_York
Atlanta|United States|America/New_York
Chicago|United States|America/Chicago
Dallas|United States|America/Chicago
Houston|United States|America/Chicago
New Orleans|United States|America/Chicago
Denver|United States|America/Denver
Phoenix|United States|America/Phoenix
Salt Lake City|United States|America/Denver
Los Angeles|United States|America/Los_Angeles|la
San Francisco|United States|America/Los_Angeles
Seattle|United States|America/Los_Angeles
Las Vegas|United States|America/Los_Angeles
Anchorage|United States|America/Anchorage
Honolulu|United States|Pacific/Honolulu
Toronto|Canada|America/Toronto
Montreal|Canada|America/Montreal
Ottawa|Canada|America/Toronto
Vancouver|Canada|America/Vancouver
Calgary|Canada|America/Edmonton
Edmonton|Canada|America/Edmonton
Winnipeg|Canada|America/Winnipeg
Mexico City|Mexico|America/Mexico_City
Guadalajara|Mexico|America/Mexico_City
Tijuana|Mexico|America/Tijuana
São Paulo|Brazil|America/Sao_Paulo
Rio de Janeiro|Brazil|America/Sao_Paulo
Brasilia|Brazil|America/Sao_Paulo
Buenos Aires|Argentina|America/Argentina/Buenos_Aires
Córdoba|Argentina|America/Argentina/Cordoba
Santiago|Chile|America/Santiago
Lima|Peru|America/Lima
Bogotá|Colombia|America/Bogota
Caracas|Venezuela|America/Caracas
Quito|Ecuador|America/Guayaquil
La Paz|Bolivia|America/La_Paz
Montevideo|Uruguay|America/Montevideo
Sydney|Australia|Australia/Sydney
Melbourne|Australia|Australia/Melbourne
Brisbane|Australia|Australia/Brisbane
Perth|Australia|Australia/Perth
Adelaide|Australia|Australia/Adelaide
Darwin|Australia|Australia/Darwin
Hobart|Australia|Australia/Hobart
Auckland|New Zealand|Pacific/Auckland
Wellington|New Zealand|Pacific/Auckland
Christchurch|New Zealand|Pacific/Auckland
Suva|Fiji|Pacific/Fiji
Port Moresby|Papua New Guinea|Pacific/Port_Moresby
Cairo|Egypt|Africa/Cairo
Alexandria|Egypt|Africa/Cairo
Casablanca|Morocco|Africa/Casablanca
Rabat|Morocco|Africa/Casablanca
Algiers|Algeria|Africa/Algiers
Tunis|Tunisia|Africa/Tunis
Tripoli|Libya|Africa/Tripoli
Lagos|Nigeria|Africa/Lagos
Abuja|Nigeria|Africa/Lagos
Accra|Ghana|Africa/Accra
Dakar|Senegal|Africa/Dakar
Abidjan|Ivory Coast|Africa/Abidjan
Nairobi|Kenya|Africa/Nairobi
Addis Ababa|Ethiopia|Africa/Addis_Ababa
Dar es Salaam|Tanzania|Africa/Dar_es_Salaam
Kampala|Uganda|Africa/Kampala
Cape Town|South Africa|Africa/Johannesburg
Johannesburg|South Africa|Africa/Johannesburg
Durban|South Africa|Africa/Johannesburg
Pretoria|South Africa|Africa/Johannesburg
Reykjavik|Iceland|Atlantic/Reykjavik
Bermuda|Bermuda|Atlantic/Bermuda
Azores|Portugal|Atlantic/Azores
`.trim().split("\n").map(l => { const [city, country, timezone, alias = ""] = l.split("|"); return { city, country, timezone, alias }; });
