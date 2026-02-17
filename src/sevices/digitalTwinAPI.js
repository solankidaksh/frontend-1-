const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export async function fetchDigitalTwin(userId, data) {
    const res = await fetch(`${API_BASE_URL}/digital-twin/update/${userId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });

    return await res.json();
}

export async function fetchCurrentUserTwin() {
    const token = localStorage.getItem('token');
    if (!token) {
        throw new Error("No authentication token found");
    }

    const res = await fetch(`${API_BASE_URL}/digital-twin/current`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    });

    if (!res.ok) {
        throw new Error(`Failed to fetch digital twin: ${res.statusText}`);
    }

    return await res.json();
}

export async function runWhatIfSimulation(simulationData) {
    const token = localStorage.getItem('token');
    if (!token) {
        throw new Error("No authentication token found");
    }

    const res = await fetch(`${API_BASE_URL}/digital-twin/what-if-simulator`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(simulationData)
    });

    if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Simulation failed: ${errorText}`);
    }

    return await res.json();
}
