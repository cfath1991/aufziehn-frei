document.addEventListener("DOMContentLoaded", () => {
  const cardEl = document.getElementById("card");
  const statusEl = document.getElementById("status");
  const errorBoxEl = document.getElementById("errorBox");
  const ddCoordsEl = document.getElementById("ddCoords");
  const dmsCoordsEl = document.getElementById("dmsCoords");
  const accuracyEl = document.getElementById("accuracy");
  const refreshBtn = document.getElementById("refreshBtn");
  const refreshBtnText = document.getElementById("refreshBtnText");
  const copyBtn = document.getElementById("copyBtn");
  const mapsLink = document.getElementById("mapsLink");

  let currentDDString = "";

  function toDMS(deg, isLat) {
    const dir = deg >= 0 ? (isLat ? "N" : "E") : (isLat ? "S" : "W");
    const abs = Math.abs(deg);
    const d = Math.floor(abs);
    const minFloat = (abs - d) * 60;
    const m = Math.floor(minFloat);
    const s = ((minFloat - m) * 60).toFixed(2);
    return `${d}°${String(m).padStart(2, "0")}'${String(s).padStart(5, "0")}" ${dir}`;
  }

  function setLoadingState(isLoading) {
    if (isLoading) {
      cardEl.classList.add("is-loading");
      cardEl.classList.remove("has-error");
      statusEl.textContent = "Ortung läuft…";
      refreshBtn.disabled = true;
      refreshBtnText.textContent = "Suche GPS…";
      copyBtn.disabled = true;
      mapsLink.classList.add("disabled");
    } else {
      cardEl.classList.remove("is-loading");
      refreshBtn.disabled = false;
      refreshBtnText.textContent = "Neu abrufen";
    }
  }

  function showError(message) {
    setLoadingState(false);
    cardEl.classList.add("has-error");
    statusEl.textContent = "Fehler";
    errorBoxEl.textContent = message;
    errorBoxEl.classList.add("visible");
  }

  function clearError() {
    errorBoxEl.textContent = "";
    errorBoxEl.classList.remove("visible");
    cardEl.classList.remove("has-error");
  }

  function fetchLocation() {
    clearError();

    if (!("geolocation" in navigator)) {
      showError("Dein Browser unterstützt keine GPS-/Standortabfrage.");
      return;
    }

    setLoadingState(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;

        currentDDString = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
        const dmsString = `${toDMS(latitude, true)}\n${toDMS(longitude, false)}`;

        ddCoordsEl.textContent = currentDDString;
        dmsCoordsEl.textContent = dmsString;
        accuracyEl.textContent = `Genauigkeit: ±${Math.round(accuracy)} m`;

        setLoadingState(false);
        statusEl.textContent = "Aktuell";

        copyBtn.disabled = false;
        mapsLink.href = `https://www.google.com/maps?q=${latitude},${longitude}`;
        mapsLink.classList.remove("disabled");
      },
      (error) => {
        switch (error.code) {
          case error.PERMISSION_DENIED:
            showError("Standortzugriff verweigert. Bitte erlaube den Zugriff in den Browser-Einstellungen.");
            break;
          case error.POSITION_UNAVAILABLE:
            showError("Standortinformationen sind aktuell nicht verfügbar.");
            break;
          case error.TIMEOUT:
            showError("Zeitüberschreitung bei der Standortabfrage.");
            break;
          default:
            showError("Ein unbekannter Fehler ist aufgetreten.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 60000,
        maximumAge: 0
      }
    );
  }

  refreshBtn.addEventListener("click", fetchLocation);

  copyBtn.addEventListener("click", async () => {
    if (!currentDDString) return;
    try {
      await navigator.clipboard.writeText(currentDDString);
      const originalText = copyBtn.textContent;
      copyBtn.textContent = "Kopiert!";
      setTimeout(() => {
        copyBtn.textContent = originalText;
      }, 1500);
    } catch {
      showError("Kopieren in die Zwischenablage fehlgeschlagen.");
    }
  });

  // Automatically fetch GPS coordinates on page load
  fetchLocation();
});