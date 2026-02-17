import { useEffect, useState } from "react";
import DigitalTwin3D from "../components/DigitalTwin3D";
import { fetchCurrentUserTwin } from "../sevices/digitalTwinAPI";
import { Card, CardContent, CardHeader, CardTitle } from "../UI/Card";
import { Activity, Heart, AlertCircle, TrendingUp, TrendingDown } from "lucide-react";

// Default twin data for when user has no health data yet
const DEFAULT_TWIN_DATA = {
    predicted_weight_4w: 70.0,
    muscle_change: 0.0,
    fat_change: 0.0,
    heart_risk: 0.2,
    diabetes_risk: 0.15,
    energy_level: "Moderate",
    asthma_risk: 0.2,
    asthma_risk_level: "Low",
    heart_risk_level: "Normal",
    respiratory_health: 0.85,
    cardiovascular_health: 0.85,
    bmi: 22.0,
    vitals: {
        heart_rate: 72,
        respiratory_rate: 16,
        oxygen_saturation: 98
    }
};

export default function DigitalTwinPage() {
    const [twin, setTwin] = useState(DEFAULT_TWIN_DATA);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [usingDefault, setUsingDefault] = useState(false);

    useEffect(() => {
        async function loadTwin() {
            try {
                setLoading(true);
                setError('');
                const data = await fetchCurrentUserTwin();
                setTwin(data);
                setUsingDefault(false);
            } catch (err) {
                console.error("Error loading digital twin:", err);
                // Use default data instead of showing error
                setTwin(DEFAULT_TWIN_DATA);
                setUsingDefault(true);
                setError(''); // Don't show error, just use defaults
            } finally {
                setLoading(false);
            }
        }

        loadTwin();
    }, []);

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center text-white">
                <div className="text-xl animate-pulse">Loading Your Digital Twin...</div>
            </div>
        );
    }

    // Helper function to get risk color
    const getRiskColor = (risk) => {
        if (risk >= 0.7) return "text-red-400";
        if (risk >= 0.4) return "text-yellow-400";
        return "text-green-400";
    };

    // Helper function to get health status
    const getHealthStatus = (score) => {
        if (score >= 0.8) return { text: "Excellent", color: "text-green-400" };
        if (score >= 0.6) return { text: "Good", color: "text-yellow-400" };
        if (score >= 0.4) return { text: "Fair", color: "text-orange-400" };
        return { text: "Poor", color: "text-red-400" };
    };

    const respiratoryStatus = getHealthStatus(twin?.respiratory_health ?? 0.85);
    const cardiovascularStatus = getHealthStatus(twin?.cardiovascular_health ?? 0.85);

    return (
        <div className="container mx-auto px-4 py-8 text-white min-h-screen">
            <div className="mb-8">
                <h1 className="text-4xl font-bold mb-2">Your AI Digital Twin</h1>
                <p className="text-gray-400">Interactive 3D visualization of your health metrics</p>
                {usingDefault && (
                    <div className="mt-4 p-3 bg-blue-500/20 border border-blue-500/30 rounded-lg">
                        <p className="text-blue-200 text-sm">
                            💡 Showing default body model. Make health predictions to see your personalized digital twin with real-time health data.
                        </p>
                    </div>
                )}
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* 3D Model Section */}
                <div className="lg:col-span-2">
                    <Card style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.2)', height: '600px' }}>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Activity className="text-blue-400" />
                                3D Body Visualization
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="h-full p-0">
                            <div className="h-full w-full">
                                <DigitalTwin3D twin={twin} />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Health Metrics Panel */}
                <div className="space-y-6">
                    {/* Respiratory Health */}
                    <Card style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.2)' }}>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <Activity className="text-blue-400" />
                                Respiratory Health
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-gray-400 text-sm">Status</span>
                                    <span className={`font-bold ${respiratoryStatus.color}`}>
                                        {respiratoryStatus.text}
                                    </span>
                                </div>
                                <div className="w-full bg-gray-700 rounded-full h-2">
                                    <div
                                        className={`h-2 rounded-full transition-all ${
                                            (twin?.respiratory_health ?? 0.85) >= 0.8 ? 'bg-green-500' :
                                            (twin?.respiratory_health ?? 0.85) >= 0.6 ? 'bg-yellow-500' :
                                            (twin?.respiratory_health ?? 0.85) >= 0.4 ? 'bg-orange-500' : 'bg-red-500'
                                        }`}
                                        style={{ width: `${(twin?.respiratory_health ?? 0.85) * 100}%` }}
                                    />
                                </div>
                            </div>
                            <div className="pt-2 border-t border-white/10">
                                <div className="text-sm text-gray-400">Asthma Risk</div>
                                <div className={`text-xl font-bold ${getRiskColor(twin?.asthma_risk ?? 0.2)}`}>
                                    {twin?.asthma_risk_level || `${((twin?.asthma_risk ?? 0.2) * 100).toFixed(0)}%`}
                                </div>
                            </div>
                            {(twin?.vitals?.respiratory_rate || usingDefault) && (
                                <div className="text-sm">
                                    <span className="text-gray-400">Respiratory Rate: </span>
                                    <span className="font-semibold">{twin?.vitals?.respiratory_rate ?? 16} bpm</span>
                                </div>
                            )}
                            {(twin?.vitals?.oxygen_saturation || usingDefault) && (
                                <div className="text-sm">
                                    <span className="text-gray-400">O₂ Saturation: </span>
                                    <span className="font-semibold">{twin?.vitals?.oxygen_saturation ?? 98}%</span>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Cardiovascular Health */}
                    <Card style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.2)' }}>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <Heart className="text-red-400" />
                                Cardiovascular Health
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-gray-400 text-sm">Status</span>
                                    <span className={`font-bold ${cardiovascularStatus.color}`}>
                                        {cardiovascularStatus.text}
                                    </span>
                                </div>
                                <div className="w-full bg-gray-700 rounded-full h-2">
                                    <div
                                        className={`h-2 rounded-full transition-all ${
                                            (twin?.cardiovascular_health ?? 0.85) >= 0.8 ? 'bg-green-500' :
                                            (twin?.cardiovascular_health ?? 0.85) >= 0.6 ? 'bg-yellow-500' :
                                            (twin?.cardiovascular_health ?? 0.85) >= 0.4 ? 'bg-orange-500' : 'bg-red-500'
                                        }`}
                                        style={{ width: `${(twin?.cardiovascular_health ?? 0.85) * 100}%` }}
                                    />
                                </div>
                            </div>
                            <div className="pt-2 border-t border-white/10">
                                <div className="text-sm text-gray-400">Heart Disease Risk</div>
                                <div className={`text-xl font-bold ${getRiskColor(twin?.heart_risk ?? 0.2)}`}>
                                    {twin?.heart_risk_level || `${((twin?.heart_risk ?? 0.2) * 100).toFixed(0)}%`}
                                </div>
                            </div>
                            {(twin?.vitals?.heart_rate || usingDefault) && (
                                <div className="text-sm">
                                    <span className="text-gray-400">Heart Rate: </span>
                                    <span className="font-semibold">{twin?.vitals?.heart_rate ?? 72} bpm</span>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Body Composition */}
                    <Card style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.2)' }}>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <TrendingUp className="text-purple-400" />
                                Body Composition
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {(twin?.bmi || usingDefault) && (
                                <div>
                                    <div className="text-sm text-gray-400 mb-1">BMI</div>
                                    <div className="text-2xl font-bold">{twin?.bmi ?? 22.0}</div>
                                </div>
                            )}
                            <div className="flex justify-between items-center pt-2 border-t border-white/10">
                                <span className="text-sm text-gray-400">Muscle Change</span>
                                <span className={`font-semibold flex items-center gap-1 ${
                                    (twin?.muscle_change ?? 0) > 0 ? 'text-green-400' : 'text-gray-400'
                                }`}>
                                    {(twin?.muscle_change ?? 0) > 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                                    {(twin?.muscle_change ?? 0) > 0 ? '+' : ''}{(twin?.muscle_change ?? 0).toFixed(2)}%
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-400">Fat Change</span>
                                <span className={`font-semibold flex items-center gap-1 ${
                                    (twin?.fat_change ?? 0) < 0 ? 'text-green-400' : 'text-gray-400'
                                }`}>
                                    {(twin?.fat_change ?? 0) < 0 ? <TrendingDown size={16} /> : <TrendingUp size={16} />}
                                    {(twin?.fat_change ?? 0) > 0 ? '+' : ''}{(twin?.fat_change ?? 0).toFixed(2)}%
                                </span>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Energy Level */}
                    <Card style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.2)' }}>
                        <CardHeader>
                            <CardTitle className="text-lg">Energy Level</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className={`text-2xl font-bold ${
                                (twin?.energy_level ?? 'Moderate') === 'High' ? 'text-green-400' :
                                (twin?.energy_level ?? 'Moderate') === 'Moderate' ? 'text-yellow-400' : 'text-red-400'
                            }`}>
                                {twin?.energy_level ?? 'Moderate'}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Legend */}
                    <Card style={{ background: 'rgba(255, 255, 255, 0.05)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                        <CardHeader>
                            <CardTitle className="text-sm text-gray-400">Color Legend</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 text-xs">
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-green-500 rounded"></div>
                                <span>Healthy (80-100%)</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                                <span>Moderate (60-79%)</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-orange-500 rounded"></div>
                                <span>Warning (40-59%)</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-red-500 rounded"></div>
                                <span>Critical (&lt;40%)</span>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
