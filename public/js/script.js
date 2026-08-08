// ================= FORM VALIDATION =================

(() => {
    "use strict";

    const forms = document.querySelectorAll(".needs-validation");

    Array.from(forms).forEach((form) => {

        form.addEventListener("submit", (event) => {

            if (!form.checkValidity()) {
                event.preventDefault();
                event.stopPropagation();
            }

            form.classList.add("was-validated");

        }, false);

    });

})();


// ================= MAP =================

const mapElement = document.getElementById("map");

if (mapElement && typeof L !== "undefined") {

    const location = `${listingLocation}, ${listingCountry}`;

    const map = L.map("map").setView(
        [20.5937, 78.9629],
        5
    );

    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution: "&copy; OpenStreetMap contributors"
        }
    ).addTo(map);


    // Search actual location
    fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}`
    )
        .then(response => response.json())

        .then(data => {

            if (data.length > 0) {

                const latitude = parseFloat(data[0].lat);
                const longitude = parseFloat(data[0].lon);

                // Move map to actual location
                map.setView(
                    [latitude, longitude],
                    12
                );

                // Add marker
                L.marker([latitude, longitude])
                    .addTo(map)
                    .bindPopup(
                        `<b>${listingLocation}</b><br>${listingCountry}`
                    )
                    .openPopup();

            } else {

                console.log(
                    "Location not found:",
                    location
                );

            }

        })

        .catch(error => {

            console.log(
                "Map error:",
                error
            );

        });

}