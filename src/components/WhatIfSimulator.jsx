import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../UI/Card';
import Button from '../UI/Button';
import { Field, Input, Select } from '../UI/Field';
import { Activity, TrendingUp, TrendingDown, Heart, AlertCircle, Sparkles, BarChart3 } from 'lucide-react';
import { runWhatIfSimulation } from '../sevices/digitalTwinAPI';

export default function WhatIfSimulator() {
    const [formData, setFormData] = useState({
        weight: '',
        height: '',
        age: '',
        gender: 'Male',
        body_fat: '',
        calories: '',
        steps: '',
        days: 30
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [results, setResults] = useState(null);

    // Debug: Log when component renders
    React.useEffect(() => {
        console.log('WhatIfSimulator component rendered');
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'days' ? parseInt(value) || 30 : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        setResults(null);

        try {
            const data = {
                weight: parseFloat(formData.weight),
                height: parseFloat(formData.height),
                age: parseInt(formData.age),
                gender: formData.gender,
                body_fat: parseFloat(formData.body_fat),
                calories: parseFloat(formData.calories),
                steps: parseInt(formData.steps),
                days: formData.days
            };

            const response = await runWhatIfSimulation(data);
            setResults(response);
        } catch (err) {
            setError(err.message || 'Failed to run simulation');
        } finally {
            setLoading(false);
        }
    };

    const getRiskColor = (risk) => {
        if (risk >= 70) return "text-red-400";
        if (risk >= 40) return "text-yellow-400";
        return "text-green-400";
    };

    const getRiskLevel = (risk) => {
        if (risk >= 70) return "High";
        if (risk >= 40) return "Moderate";
        return "Low";
    };

    return (
        <div className="space-y-6">
            <Card style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.2)' }}>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Sparkles className="text-purple-400" />
                        What-IF Simulator
                    </CardTitle>
                    <p className="text-sm text-gray-400 mt-2">
                        Simulate how your body would change based on different calorie intake and activity levels
                    </p>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                            <Field label="Weight (kg)" labelColor="#F7E5A6">
                                <Input
                                    type="number"
                                    name="weight"
                                    value={formData.weight}
                                    onChange={handleChange}
                                    placeholder="75"
                                    step="0.1"
                                    required
                                />
                            </Field>
                            <Field label="Height (cm)" labelColor="#F7E5A6">
                                <Input
                                    type="number"
                                    name="height"
                                    value={formData.height}
                                    onChange={handleChange}
                                    placeholder="175"
                                    step="0.1"
                                    required
                                />
                            </Field>
                            <Field label="Age" labelColor="#F7E5A6">
                                <Input
                                    type="number"
                                    name="age"
                                    value={formData.age}
                                    onChange={handleChange}
                                    placeholder="30"
                                    required
                                />
                            </Field>
                            <Field label="Gender" labelColor="#F7E5A6">
                                <Select
                                    name="gender"
                                    value={formData.gender}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                </Select>
                            </Field>
                            <Field label="Body Fat (%)" labelColor="#F7E5A6">
                                <Input
                                    type="number"
                                    name="body_fat"
                                    value={formData.body_fat}
                                    onChange={handleChange}
                                    placeholder="20"
                                    step="0.1"
                                    min="0"
                                    max="100"
                                    required
                                />
                            </Field>
                            <Field label="Daily Calories" labelColor="#F7E5A6">
                                <Input
                                    type="number"
                                    name="calories"
                                    value={formData.calories}
                                    onChange={handleChange}
                                    placeholder="2000"
                                    required
                                />
                            </Field>
                            <Field label="Daily Steps" labelColor="#F7E5A6">
                                <Input
                                    type="number"
                                    name="steps"
                                    value={formData.steps}
                                    onChange={handleChange}
                                    placeholder="10000"
                                    required
                                />
                            </Field>
                            <Field label="Simulation Days" labelColor="#F7E5A6">
                                <Input
                                    type="number"
                                    name="days"
                                    value={formData.days}
                                    onChange={handleChange}
                                    placeholder="30"
                                    min="1"
                                    max="365"
                                    required
                                />
                            </Field>
                        </div>

                        {error && (
                            <div className="p-3 bg-red-500/20 border border-red-500/30 rounded-lg text-red-200 text-sm">
                                <AlertCircle className="inline mr-2" size={16} />
                                {error}
                            </div>
                        )}

                        <Button
                            type="submit"
                            disabled={loading}
                            style={{
                                width: '100%',
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                border: 'none',
                                color: 'white',
                                padding: '12px',
                            }}
                        >
                            {loading ? 'Running Simulation...' : 'Run Simulation'}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {results && (
                <div className="space-y-6">
                    {/* Summary Cards */}
                    <div className="grid md:grid-cols-3 gap-4">
                        <Card style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.2)' }}>
                            <CardHeader>
                                <CardTitle className="text-sm text-gray-400">Weight Change</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className={`text-2xl font-bold flex items-center gap-2 ${
                                    results.weight_change < 0 ? 'text-green-400' : 
                                    results.weight_change > 0 ? 'text-red-400' : 'text-gray-400'
                                }`}>
                                    {results.weight_change < 0 ? <TrendingDown size={20} /> : 
                                     results.weight_change > 0 ? <TrendingUp size={20} /> : null}
                                    {results.weight_change > 0 ? '+' : ''}{results.weight_change.toFixed(2)} kg
                                </div>
                                <div className="text-sm text-gray-400 mt-1">
                                    {results.initial_weight} → {results.final_weight} kg
                                </div>
                            </CardContent>
                        </Card>

                        <Card style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.2)' }}>
                            <CardHeader>
                                <CardTitle className="text-sm text-gray-400">Body Fat Change</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className={`text-2xl font-bold flex items-center gap-2 ${
                                    results.body_fat_change < 0 ? 'text-green-400' : 
                                    results.body_fat_change > 0 ? 'text-red-400' : 'text-gray-400'
                                }`}>
                                    {results.body_fat_change < 0 ? <TrendingDown size={20} /> : 
                                     results.body_fat_change > 0 ? <TrendingUp size={20} /> : null}
                                    {results.body_fat_change > 0 ? '+' : ''}{results.body_fat_change.toFixed(2)}%
                                </div>
                                <div className="text-sm text-gray-400 mt-1">
                                    {results.initial_body_fat}% → {results.final_body_fat}%
                                </div>
                            </CardContent>
                        </Card>

                        <Card style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.2)' }}>
                            <CardHeader>
                                <CardTitle className="text-sm text-gray-400">BMR Change</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className={`text-2xl font-bold flex items-center gap-2 ${
                                    results.final_bmr > results.initial_bmr ? 'text-green-400' : 
                                    results.final_bmr < results.initial_bmr ? 'text-red-400' : 'text-gray-400'
                                }`}>
                                    {results.final_bmr > results.initial_bmr ? <TrendingUp size={20} /> : 
                                     results.final_bmr < results.initial_bmr ? <TrendingDown size={20} /> : null}
                                    {results.final_bmr > results.initial_bmr ? '+' : ''}
                                    {(results.final_bmr - results.initial_bmr).toFixed(1)} kcal
                                </div>
                                <div className="text-sm text-gray-400 mt-1">
                                    {results.initial_bmr} → {results.final_bmr} kcal/day
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Risk Forecast */}
                    {results.risk_forecast && (
                        <Card style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.2)' }}>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Heart className="text-red-400" />
                                    Disease Risk Forecast
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid md:grid-cols-2 gap-6">
                                    <div>
                                        <h4 className="text-gray-400 mb-3">Heart Disease Risk</h4>
                                        <div className="space-y-2">
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm text-gray-400">Current</span>
                                                <span className={`font-bold ${getRiskColor(results.risk_forecast.heart.current)}`}>
                                                    {results.risk_forecast.heart.current}% ({getRiskLevel(results.risk_forecast.heart.current)})
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm text-gray-400">Future ({formData.days || 30} days)</span>
                                                <span className={`font-bold flex items-center gap-1 ${
                                                    results.risk_forecast.heart.future < results.risk_forecast.heart.current ? 'text-green-400' :
                                                    results.risk_forecast.heart.future > results.risk_forecast.heart.current ? 'text-red-400' : 'text-gray-400'
                                                }`}>
                                                    {results.risk_forecast.heart.future < results.risk_forecast.heart.current ? <TrendingDown size={16} /> :
                                                     results.risk_forecast.heart.future > results.risk_forecast.heart.current ? <TrendingUp size={16} /> : null}
                                                    {results.risk_forecast.heart.future}% ({getRiskLevel(results.risk_forecast.heart.future)})
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div>
                                        <h4 className="text-gray-400 mb-3">Asthma Risk</h4>
                                        <div className="space-y-2">
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm text-gray-400">Current</span>
                                                <span className={`font-bold ${getRiskColor(results.risk_forecast.asthma.current)}`}>
                                                    {results.risk_forecast.asthma.current}% ({getRiskLevel(results.risk_forecast.asthma.current)})
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm text-gray-400">Future ({formData.days || 30} days)</span>
                                                <span className={`font-bold flex items-center gap-1 ${
                                                    results.risk_forecast.asthma.future < results.risk_forecast.asthma.current ? 'text-green-400' :
                                                    results.risk_forecast.asthma.future > results.risk_forecast.asthma.current ? 'text-red-400' : 'text-gray-400'
                                                }`}>
                                                    {results.risk_forecast.asthma.future < results.risk_forecast.asthma.current ? <TrendingDown size={16} /> :
                                                     results.risk_forecast.asthma.future > results.risk_forecast.asthma.current ? <TrendingUp size={16} /> : null}
                                                    {results.risk_forecast.asthma.future}% ({getRiskLevel(results.risk_forecast.asthma.future)})
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Charts/Visualizations */}
                    <Card style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.2)' }}>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <BarChart3 className="text-blue-400" />
                                Simulation History
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {/* Weight Chart */}
                                <div>
                                    <h4 className="text-sm text-gray-400 mb-2">Weight Over Time</h4>
                                    <div className="h-32 bg-white/5 rounded-lg p-4 flex items-end gap-1">
                                        {results.history.map((day, idx) => {
                                            const maxWeight = Math.max(...results.history.map(d => d.weight));
                                            const minWeight = Math.min(...results.history.map(d => d.weight));
                                            const range = maxWeight - minWeight || 1;
                                            const height = ((day.weight - minWeight) / range) * 100;
                                            return (
                                                <div
                                                    key={idx}
                                                    className="flex-1 bg-gradient-to-t from-blue-500 to-purple-500 rounded-t"
                                                    style={{ height: `${height}%`, minHeight: '4px' }}
                                                    title={`Day ${day.day}: ${day.weight}kg`}
                                                />
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Body Fat Chart */}
                                <div>
                                    <h4 className="text-sm text-gray-400 mb-2">Body Fat Over Time</h4>
                                    <div className="h-32 bg-white/5 rounded-lg p-4 flex items-end gap-1">
                                        {results.history.map((day, idx) => {
                                            const maxBF = Math.max(...results.history.map(d => d.body_fat));
                                            const minBF = Math.min(...results.history.map(d => d.body_fat));
                                            const range = maxBF - minBF || 1;
                                            const height = ((day.body_fat - minBF) / range) * 100;
                                            return (
                                                <div
                                                    key={idx}
                                                    className="flex-1 bg-gradient-to-t from-orange-500 to-red-500 rounded-t"
                                                    style={{ height: `${height}%`, minHeight: '4px' }}
                                                    title={`Day ${day.day}: ${day.body_fat}%`}
                                                />
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Health Score Chart */}
                                <div>
                                    <h4 className="text-sm text-gray-400 mb-2">Health Score Over Time</h4>
                                    <div className="h-32 bg-white/5 rounded-lg p-4 flex items-end gap-1">
                                        {results.history.map((day, idx) => {
                                            const maxScore = Math.max(...results.history.map(d => d.health_score));
                                            const minScore = Math.min(...results.history.map(d => d.health_score));
                                            const range = maxScore - minScore || 1;
                                            const height = ((day.health_score - minScore) / range) * 100;
                                            return (
                                                <div
                                                    key={idx}
                                                    className="flex-1 bg-gradient-to-t from-green-500 to-emerald-500 rounded-t"
                                                    style={{ height: `${height}%`, minHeight: '4px' }}
                                                    title={`Day ${day.day}: ${day.health_score}`}
                                                />
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* AI Explanation */}
                    {results.explanation && (
                        <Card style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.2)' }}>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Sparkles className="text-purple-400" />
                                    AI Health Analysis
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="p-4 rounded-lg bg-purple-500/10 border border-purple-500/20">
                                    <p className="text-purple-100 whitespace-pre-line leading-relaxed">
                                        {results.explanation}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Detailed History Table */}
                    <Card style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.2)' }}>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Activity className="text-blue-400" />
                                Daily Progress
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-white/10">
                                            <th className="text-left p-2 text-gray-400">Day</th>
                                            <th className="text-left p-2 text-gray-400">Weight</th>
                                            <th className="text-left p-2 text-gray-400">Body Fat</th>
                                            <th className="text-left p-2 text-gray-400">BMR</th>
                                            <th className="text-left p-2 text-gray-400">Fitness</th>
                                            <th className="text-left p-2 text-gray-400">Health Score</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {results.history.filter((_, idx) => idx % Math.ceil(results.history.length / 10) === 0 || idx === results.history.length - 1).map((day) => (
                                            <tr key={day.day} className="border-b border-white/5">
                                                <td className="p-2">{day.day}</td>
                                                <td className="p-2">{day.weight} kg</td>
                                                <td className="p-2">{day.body_fat}%</td>
                                                <td className="p-2">{day.bmr} kcal</td>
                                                <td className="p-2">
                                                    <span className={`px-2 py-1 rounded text-xs ${
                                                        day.fitness === 'Athlete' ? 'bg-green-500/20 text-green-400' :
                                                        day.fitness === 'Fit' ? 'bg-blue-500/20 text-blue-400' :
                                                        day.fitness === 'Average' ? 'bg-yellow-500/20 text-yellow-400' :
                                                        'bg-red-500/20 text-red-400'
                                                    }`}>
                                                        {day.fitness}
                                                    </span>
                                                </td>
                                                <td className="p-2">
                                                    <span className={`font-semibold ${
                                                        day.health_score >= 80 ? 'text-green-400' :
                                                        day.health_score >= 60 ? 'text-yellow-400' :
                                                        'text-red-400'
                                                    }`}>
                                                        {day.health_score}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
}

