const map = L.map('map', { zoomControl: false }).setView([48.8566, 2.3522], 12);

L.control.zoom({ position: 'bottomright' }).addTo(map);

L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap &copy; CARTO',
    subdomains: 'abcd',
    maxZoom: 20
}).addTo(map);

let searchLayer = L.layerGroup().addTo(map);

const searchInput = document.getElementById('searchInput');
const loader = document.getElementById('searchLoader');

searchInput.addEventListener('keydown', async (e) => {
    if (e.key === 'Enter') {
        const query = searchInput.value.trim();
        if (!query) return;

        loader.classList.add('active');
        searchInput.blur(); 

        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${query}`);
            const data = await response.json();

            if (data && data.length > 0) {
                const place = data[0];
                const lat = place.lat;
                const lon = place.lon;

                map.flyTo([lat, lon], 13, { 
                    animate: true, 
                    duration: 2.5,
                    easeLinearity: 0.25 
                });

                searchLayer.clearLayers();
                const darkIcon = L.divIcon({
                    className: 'custom-pin',
                    html: `<div style="background:var(--primary); width:16px; height:16px; border-radius:50%; box-shadow:0 0 20px var(--primary); border:3px solid white;"></div>`,
                    iconSize: [20, 20],
                    iconAnchor: [10, 10]
                });

                L.marker([lat, lon], { icon: darkIcon }).addTo(searchLayer);

                openPanel(place.display_name, lat, lon);
            } else {
                searchInput.style.transform = 'translateX(10px)';
                setTimeout(() => searchInput.style.transform = 'translateX(0)', 100);
                alert("Ville introuvable 🌑");
            }
        } catch (error) {
            console.error(error);
        } finally {
            loader.classList.remove('active');
        }
    }
});

function openPanel(name, lat, lon) {
    const panel = document.getElementById('infoPanel');
    const title = name.split(',')[0];
    
    document.getElementById('panelTitle').innerText = title;
    document.getElementById('panelDesc').innerHTML = `
        <span style="color:var(--primary); font-weight:600">Coordonnées GPS</span><br>
        ${parseFloat(lat).toFixed(4)}, ${parseFloat(lon).toFixed(4)}<br><br>
        <span style="color:var(--primary); font-weight:600">Adresse complète</span><br>
        ${name}
    `;
    
    document.getElementById('panelImg').src = `https://picsum.photos/seed/${title}night/600/400?grayscale`;
    
    panel.classList.add('open');
}

function closePanel() {
    document.getElementById('infoPanel').classList.remove('open');
}