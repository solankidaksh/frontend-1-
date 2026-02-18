import React, { useState, useEffect } from 'react';
import { User, Activity, Heart, TrendingUp, AlertCircle, Box } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../UI/Card';
import DigitalTwin3D from '../components/DigitalTwin3D';
import WhatIfSimulator from '../components/WhatIfSimulator';
import Button from '../UI/Button';


const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Helper function to get color based on risk level
const getRiskColor = (riskLevel) => {
    if (!riskLevel || riskLevel === "No Data") return "text-gray-400";
    
    const risk = riskLevel.toLowerCase();
    if (risk === "high" || risk === "critical" || risk === "high risk") {
        return "text-red-400";
    } else if (risk === "elevated" || risk === "moderate") {
        return "text-yellow-400";
    } else if (risk === "low" || risk === "normal" || risk === "low risk") {
        return "text-green-400";
    }
    return "text-gray-400";
};

const UserProfile = ({ onNavigate }) => {
    const [user, setUser] = useState(null);
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) throw new Error("No access token found. Please login.");

                // 1. Fetch User Details
                const userRes = await fetch(`${API_BASE_URL}/api/users/me`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (!userRes.ok) throw new Error("Failed to fetch user details");
                const userData = await userRes.json();

                // 2. Fetch AI Summary
                // We don't fail hard if this fails, just show partial data
                let summaryData = null;
                try {
                    const summaryRes = await fetch(`${API_BASE_URL}/coach/summary`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (summaryRes.ok) {
                        summaryData = await summaryRes.json();
                    } else {
                        console.warn("Could not fetch summary:", await summaryRes.text());
                    }
                } catch (summErr) {
                    console.warn("Summary fetch error", summErr);
                }

                // Process Medical Conditions (could be JSON string, comma string, or null)
                let conditions = [];
                if (userData.medical_conditions) {
                    if (userData.medical_conditions.trim().startsWith('[')) {
                        try { conditions = JSON.parse(userData.medical_conditions); } catch (e) { conditions = [userData.medical_conditions]; }
                    } else {
                        conditions = userData.medical_conditions.split(',').map(s => s.trim());
                    }
                }

                setUser({
                    name: userData.name,
                    email: userData.email,
                    age: userData.age || 'N/A',
                    gender: userData.gender || 'N/A',
                    // Use dicebear if no photo provided
                    photo: userData.profile_photo || `https://api.dicebear.com/7.x/avataaars/svg?seed=${userData.name}`,
                    medicalConditions: conditions,
                    // Prefer AI calculated score, fallback to db score, fallback to 0
                    lifestyleScore: summaryData?.lifestyleScore || userData.lifestyle_score || 0
                });

                setSummary(summaryData);

            } catch (err) {
                console.error(err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) return (
        <div className="flex h-64 items-center justify-center text-white">
            <div className="text-xl animate-pulse">Loading Profile & Health Analysis...</div>
        </div>
    );

    if (error) return (
        <div className="flex h-64 items-center justify-center text-red-400">
            <div className="flex items-center gap-2">
                <AlertCircle />
                <span>Error loading profile: {error}</span>
            </div>
        </div>
    );

    if (!user) return null;

    return (
        <div className="container mx-auto px-4 py-8 text-white">
            <div className="grid md:grid-cols-3 gap-8">
                {/* Left Column: User Info */}
                <div className="md:col-span-1 space-y-6">
                    <Card style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.2)' }}>
                        <CardHeader className="flex flex-col items-center">
                            <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-primary mb-4 bg-white/10">
                                <img src={user.photo} alt="Profile" className="w-full h-full object-cover" />
                            </div>
                            <CardTitle className="text-2xl font-bold">{user.name}</CardTitle>
                            <p className="text-gray-300">{user.email}</p>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex justify-between border-b border-white/10 pb-2">
                                <span className="text-gray-400">Age</span>
                                <span>{user.age}</span>
                            </div>
                            <div className="flex justify-between border-b border-white/10 pb-2">
                                <span className="text-gray-400">Gender</span>
                                <span>{user.gender}</span>
                            </div>
                            <div>
                                <h4 className="text-gray-400 mb-2">Medical Conditions</h4>
                                <div className="flex flex-wrap gap-2">
                                    {user.medicalConditions.length > 0 ? (
                                        user.medicalConditions.map((condition, idx) => (
                                            <span key={idx} className="bg-red-500/20 text-red-200 px-2 py-1 rounded-full text-sm border border-red-500/30">
                                                {condition}
                                            </span>
                                        ))
                                    ) : (
                                        <span className="text-gray-500 italic">None listed</span>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.2)' }}>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Activity className="text-green-400" />
                                Lifestyle Score
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center">
                            <div className="relative w-32 h-32 flex items-center justify-center">
                                <svg className="w-full h-full transform -rotate-90">
                                    <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-gray-700" />
                                    <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="12" fill="transparent"
                                        strokeDasharray={351.86}
                                        strokeDashoffset={351.86 - (351.86 * user.lifestyleScore) / 100}
                                        className="text-green-500 transition-all duration-1000 ease-out"
                                    />
                                </svg>
                                <span className="absolute text-3xl font-bold">{user.lifestyleScore}</span>
                            </div>
                            <p className="mt-4 text-center text-gray-300 text-sm">
                                {summary?.recommendation ? "Based on AI Analysis" : "Initial Score"}
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column: Health Coach & Integration */}
                <div className="md:col-span-2 space-y-6">
                    <Card style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.2)' }}>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Heart className="text-red-400" />
                                AI Health Coach Summary
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-6">
                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                                    <h4 className="text-gray-400 text-sm mb-1">Asthma Risk Prediction</h4>
                                    <div className="flex items-end gap-2">
                                        <span className={`text-2xl font-bold ${getRiskColor(summary?.predictionSummary?.asthmaRisk)}`}>
                                            {summary?.predictionSummary?.asthmaRisk || "No Data"}
                                        </span>
                                    </div>
                                </div>
                                <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                                    <h4 className="text-gray-400 text-sm mb-1">Heart Disease Risk</h4>
                                    <div className="flex items-end gap-2">
                                        <span className={`text-2xl font-bold ${getRiskColor(summary?.predictionSummary?.heartDiseaseRisk)}`}>
                                            {summary?.predictionSummary?.heartDiseaseRisk || "No Data"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                                <h4 className="font-semibold text-blue-200 mb-2">Coach Recommendation</h4>
                                <p className="text-blue-100/80 text-sm">
                                    "{summary?.recommendation || "Your health coach is analyzing your data. Please check back later or interact with the Coach Panel."}"
                                </p>
                            </div>

                            {onNavigate && (
                                <div className="pt-4 border-t border-white/10">
                                    <Button
                                        onClick={() => onNavigate('digital-twin')}
                                        style={{
                                            width: '100%',
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                            border: 'none',
                                            color: 'white',
                                            padding: '12px',
                                        }}
                                    >
                                        <Box className="mr-2" size={18} />
                                        View 3D Digital Twin
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* What-IF Simulator */}
                    <WhatIfSimulator />

                    <Card style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.2)' }}>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <TrendingUp className="text-purple-400" />
                                Health Trends (Future Expansion)
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="h-64 flex items-center justify-center border-2 border-dashed border-white/20 rounded-lg bg-white/5">
                            <div className="text-center">
                                <TrendingUp className="w-12 h-12 mx-auto text-gray-500 mb-2" />
                                <p className="text-gray-400">Interactive health graphs coming soon...</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default UserProfile;
