document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('centerSearchForm');
    const mapElement = document.getElementById('map');
    const resultsContainer = document.getElementById('resultsContainer');
    const resultsSection = document.getElementById('resultsSection');
    const latitudeInput = document.getElementById('latitude');
    const longitudeInput = document.getElementById('longitude');
    const searchButton = document.getElementById('searchButton');
    const retryButton = document.getElementById('retryLocation');
    const locationStatus = document.getElementById('locationStatus');
    const currentLocation = document.getElementById('currentLocation');

    if (!form || !mapElement || !window.L) {
        return;
    }

    const map = L.map(mapElement).setView([20, 0], 2);
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19,
        attribution: 'Tiles &copy; Esri and its data providers'
    }).addTo(map);

    const userLayer = L.layerGroup().addTo(map);
    const centerLayer = L.layerGroup().addTo(map);
    let userLocation = null;
    let activeRequest = null;

    function setLocationStatus(status, message) {
        locationStatus.className = `location-status ${status}`;
        locationStatus.replaceChildren();

        const icon = document.createElement('i');
        icon.className = status === 'loading'
            ? 'fa-solid fa-spinner fa-spin'
            : status === 'success'
                ? 'fa-solid fa-circle-check'
                : 'fa-solid fa-circle-exclamation';
        const text = document.createElement('span');
        text.textContent = message;
        locationStatus.append(icon, text);
    }

    function detectLocation() {
        setLocationStatus('loading', 'Requesting access to your location...');
        searchButton.disabled = true;
        retryButton.disabled = true;

        if (!navigator.geolocation) {
            setLocationStatus('error', 'Location detection is not supported by this browser.');
            retryButton.disabled = false;
            return;
        }

        navigator.geolocation.getCurrentPosition(
            function(position) {
                const { latitude, longitude } = position.coords;
                userLocation = { latitude, longitude };
                latitudeInput.value = latitude;
                longitudeInput.value = longitude;
                currentLocation.textContent = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;

                userLayer.clearLayers();
                L.circleMarker([latitude, longitude], {
                    radius: 9,
                    color: '#fff',
                    weight: 3,
                    fillColor: '#2563eb',
                    fillOpacity: 1
                }).addTo(userLayer).bindPopup('Your current location');

                map.setView([latitude, longitude], 13);
                window.setTimeout(function() {
                    map.invalidateSize();
                }, 0);
                setLocationStatus('success', 'Your location was detected. Searching nearby centers...');
                searchButton.disabled = false;
                retryButton.disabled = false;
                searchCenters();
            },
            function(error) {
                const messages = {
                    1: 'Location permission was denied. Allow it in your browser and retry.',
                    2: 'Your location is unavailable. Check your device location settings.',
                    3: 'Location detection timed out. Please try again.'
                };
                setLocationStatus('error', messages[error.code] || 'Unable to detect your location.');
                currentLocation.textContent = 'Not available';
                retryButton.disabled = false;
                console.error('Geolocation error:', error);
            },
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
        );
    }

    function distanceInKm(lat1, lon1, lat2, lon2) {
        const radians = value => value * Math.PI / 180;
        const dLat = radians(lat2 - lat1);
        const dLon = radians(lon2 - lon1);
        const a = Math.sin(dLat / 2) ** 2
            + Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(dLon / 2) ** 2;
        return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    function getSearchTerms(centerType) {
        if (centerType === 'Blood Bank') return ['blood bank'];
        if (centerType === 'Blood Donation Center') return ['blood donation center', 'blood donation'];
        if (centerType === 'Hospital') return ['hospital blood bank', 'blood bank'];
        return ['blood bank', 'blood donation center', 'hospital blood bank'];
    }

    function buildPhotonUrl(term) {
        const parameters = new URLSearchParams({
            q: term,
            lat: String(userLocation.latitude),
            lon: String(userLocation.longitude),
            limit: '25',
            lang: 'en'
        });
        return `https://photon.komoot.io/api/?${parameters.toString()}`;
    }

    function getFeatureCoordinates(feature) {
        const coordinates = feature.geometry && feature.geometry.coordinates;
        if (Array.isArray(coordinates) && coordinates.length >= 2
            && Number.isFinite(coordinates[0]) && Number.isFinite(coordinates[1])) {
            return { latitude: coordinates[1], longitude: coordinates[0] };
        }
        return null;
    }

    function getCenterType(properties, searchTerm) {
        const name = (properties.name || '').toLowerCase();
        if (searchTerm.includes('hospital')) return 'Hospital';
        if (properties.osm_key === 'amenity' && properties.osm_value === 'hospital') return 'Hospital';
        if (properties.osm_value === 'blood_bank' || name.includes('blood bank')) {
            return 'Blood Bank';
        }
        if (properties.osm_value === 'blood_donation' || name.includes('blood donation')) {
            return 'Blood Donation Center';
        }
        return 'Blood Donation Center';
    }

    function getAddress(properties) {
        const streetAddress = [properties.housenumber, properties.street].filter(Boolean).join(' ');
        return [streetAddress, properties.city, properties.state, properties.postcode]
            .filter(Boolean)
            .join(', ') || 'Address not listed';
    }

    function createPopup(name, type) {
        const popup = document.createElement('div');
        const title = document.createElement('strong');
        const category = document.createElement('div');
        title.textContent = name;
        category.textContent = type;
        popup.append(title, category);
        return popup;
    }

    function showMessage(message, isError) {
        const element = document.createElement('p');
        element.className = isError ? 'error-message' : 'placeholder-message';
        element.textContent = message;
        resultsContainer.replaceChildren(element);
    }

    function addCenterCard(center, index) {
        const card = document.createElement('article');
        card.className = 'center-card';

        const heading = document.createElement('div');
        heading.className = 'card-header';
        const name = document.createElement('h3');
        name.textContent = center.name;
        const type = document.createElement('div');
        type.className = 'type';
        type.textContent = center.type;
        heading.append(name, type);

        const info = document.createElement('div');
        info.className = 'card-info';
        const address = document.createElement('p');
        address.className = 'center-address';
        address.textContent = getAddress(center.properties);
        const distance = document.createElement('p');
        distance.className = 'distance';
        distance.textContent = `${center.distance.toFixed(1)} km away`;
        info.append(address, distance);

        const actions = document.createElement('div');
        actions.className = 'card-actions';
        const directions = document.createElement('a');
        directions.className = 'btn-directions';
        directions.href = `https://www.google.com/maps/dir/?api=1&destination=${center.latitude},${center.longitude}`;
        directions.target = '_blank';
        directions.rel = 'noopener noreferrer';
        directions.textContent = 'Get directions';
        actions.append(directions);
        card.append(heading, info, actions);

        L.circleMarker([center.latitude, center.longitude], {
            radius: 8,
            color: '#fff',
            weight: 2,
            fillColor: '#b91c1c',
            fillOpacity: 0.95
        }).addTo(centerLayer).bindPopup(createPopup(center.name, center.type));

        card.addEventListener('click', function(event) {
            if (event.target.closest('a')) return;
            map.setView([center.latitude, center.longitude], 15);
        });
        card.setAttribute('aria-label', `Center ${index + 1}: ${center.name}`);
        return card;
    }

    async function searchCenters() {
        if (!userLocation) {
            showMessage('Allow location access to search for nearby donation centers.', true);
            resultsSection.style.display = 'block';
            return;
        }

        if (activeRequest) activeRequest.abort();
        activeRequest = new AbortController();
        const request = activeRequest;
        const timeout = window.setTimeout(() => request.abort(), 30000);
        const radiusKm = Number(document.getElementById('distance').value);
        const centerType = document.getElementById('centerType').value;
        const searchTerms = getSearchTerms(centerType);

        searchButton.disabled = true;
        searchButton.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i><span>Searching...</span>';
        resultsSection.style.display = 'block';
        showMessage('Searching mapped places for nearby donation centers...', false);
        centerLayer.clearLayers();

        try {
            const responses = await Promise.all(searchTerms.map(async function(term) {
                const response = await fetch(buildPhotonUrl(term), { signal: request.signal });
                if (!response.ok) {
                    throw new Error(`Center search failed (HTTP ${response.status}). Please try again.`);
                }
                return { term, data: await response.json() };
            }));

            const seen = new Set();
            const centers = responses.flatMap(({ term, data }) => (data.features || []).map(feature => {
                const coordinates = getFeatureCoordinates(feature);
                if (!coordinates) return null;
                const properties = feature.properties || {};
                const type = getCenterType(properties, term);
                if (centerType && type !== centerType) return null;
                const name = properties.name || type;
                const id = properties.osm_id
                    ? `${properties.osm_type}:${properties.osm_id}`
                    : `${name}:${coordinates.latitude}:${coordinates.longitude}`;
                if (seen.has(id)) return null;
                seen.add(id);

                const distance = distanceInKm(
                    userLocation.latitude,
                    userLocation.longitude,
                    coordinates.latitude,
                    coordinates.longitude
                );
                if (distance > radiusKm) return null;

                return {
                    ...coordinates,
                    properties,
                    type,
                    name,
                    distance
                };
            }).filter(Boolean).sort((a, b) => a.distance - b.distance));

            resultsContainer.replaceChildren();
            if (centers.length === 0) {
                showMessage(`No mapped centers were found within ${radiusKm} km. Try a larger radius or another center type.`, false);
                return;
            }

            const count = document.createElement('p');
            count.textContent = `Found ${centers.length} mapped location${centers.length === 1 ? '' : 's'} within ${radiusKm} km.`;
            resultsContainer.append(count);
            centers.forEach((center, index) => resultsContainer.append(addCenterCard(center, index)));

            if (centers.length > 1) {
                const bounds = L.latLngBounds([
                    [userLocation.latitude, userLocation.longitude],
                    ...centers.map(center => [center.latitude, center.longitude])
                ]);
                map.fitBounds(bounds.pad(0.15), { maxZoom: 14 });
            }
        } catch (error) {
            if (error.name === 'AbortError') {
                showMessage('The center search timed out. Please try again with a smaller radius.', true);
            } else {
                console.error('Donation center search error:', error);
                showMessage(error.message || 'Unable to load nearby centers. Please try again.', true);
            }
        } finally {
            window.clearTimeout(timeout);
            if (activeRequest === request) {
                activeRequest = null;
                searchButton.disabled = false;
                searchButton.innerHTML = '<i class="fa-solid fa-magnifying-glass"></i><span>Search Centers</span>';
            }
        }
    }

    form.addEventListener('submit', function(event) {
        event.preventDefault();
        searchCenters();
    });
    retryButton.addEventListener('click', detectLocation);
    detectLocation();
});
