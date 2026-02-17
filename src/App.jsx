import { useEffect, useState } from 'react';
// import './App.css';
import Button from './UI/Button';
import { Field, Input, Select, Fieldset } from './UI/Field';
import ShaderBackground from './components/ShaderBackground';
import LandingPage from './components/LandingPage';
import CoachPanel from './components/CoachPanel';
import UserProfile from './components/UserProfile';
// import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/login";
import Signup from "./pages/signin";
import DigitalTwinPage from "./pages/DigitalTwinPage";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Helper function to update prediction summary in user profile
const updatePredictionSummary = async (predictionType, riskLevel) => {
    try {
        const token = localStorage.getItem('token');
        if (!token) {
            console.warn('No token found, skipping prediction summary update');
            return;
        }

        const updateData = {
            predictionSummary: {
                [predictionType === 'asthma' ? 'asthmaRisk' : 'heartDiseaseRisk']: riskLevel
            }
        };

        const res = await fetch(`${API_BASE_URL}/coach/update_prediction`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(updateData)
        });

        if (!res.ok) {
            console.warn('Failed to update prediction summary:', await res.text());
        }
    } catch (error) {
        console.warn('Error updating prediction summary:', error);
        // Don't throw - this is a non-critical update
    }
};

const AsthmaSection = () => {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [prediction, setPrediction] = useState(null);
    const [predicting, setPredicting] = useState(false);
    const [editingPatient, setEditingPatient] = useState(null);
    const tabs = ['Demographics', 'Spirometry', 'Clinical Data', 'Outcomes'];
    const [currentTab, setCurrentTab] = useState(tabs[0]);

    // Keep ALL asthma fields here
    const initialFormState = {
        Age: 0, Gender: 'Male', Smoking_History: 'Never', BMI: 0, FEV1: 0,
        FVC: 0, FEV1_FVC_Ratio: 0, PEF: 0, Oxygen_Saturation: 0,
        Respiratory_Rate: 0, Heart_Rate: 0, Wheezing: 0, Cough: 0,
        Shortness_of_Breath: 0, Chest_Tightness: 0, Allergen_Exposure: 0,
        Air_Pollution_Level: 0, Family_History_Asthma: 0, Hospital_Visits: 0,
        Asthma_Diagnosis: 0 // Keep Asthma_Diagnosis for state consistency, removed before sending
    };
    const [form, setForm] = useState(initialFormState);


    const loadPatients = async () => {
        try {
            setError(''); setLoading(true);
            const res = await fetch(`${API_BASE_URL}/patients/`); // Asthma GET endpoint
            if (!res.ok) throw new Error(`Failed fetch: ${res.status}`);
            const data = await res.json(); setPatients(data);
        } catch (e) { setError(e.message || 'Failed to load patients'); } finally { setLoading(false); }
    }

    const deletePatient = async (id) => {
        if (!confirm(`Delete asthma patient ${id}?`)) return;
        try {
            setError(''); setLoading(true);
            const res = await fetch(`${API_BASE_URL}/patients/${id}`, { method: 'DELETE' }); // Asthma DELETE
            if (!res.ok) throw new Error(`Delete failed: ${res.status}`);
            await loadPatients();
        } catch (e) { setError(e.message || 'Failed to delete'); } finally { setLoading(false); }
    }

    const deleteAllPatients = async () => {
        if (!confirm('Delete ALL asthma patients? This cannot be undone!')) return;
        try {
            setError(''); setLoading(true);
            const res = await fetch(`${API_BASE_URL}/patients/`, { method: 'DELETE' }); // Asthma DELETE All
            if (!res.ok) throw new Error(`Delete failed: ${res.status}`);
            await loadPatients(); // Refresh the list
        } catch (e) { setError(e.message || 'Failed to delete all'); } finally { setLoading(false); }
    };


    const editPatient = (patient) => {
        setEditingPatient(patient);
        // Ensure all fields from the patient object are mapped, using defaults if necessary
        const editFormState = { ...initialFormState };
        for (const key in initialFormState) {
            // Only update if the patient object actually has the key
            if (patient.hasOwnProperty(key)) {
                editFormState[key] = patient[key];
            }
        }
        setForm(editFormState);
        setCurrentTab(tabs[0]); // Reset to first tab
        setPrediction(null);
    }

    const cancelEdit = () => {
        setEditingPatient(null);
        setForm(initialFormState);
        setPrediction(null);
    }

    useEffect(() => { loadPatients() }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        // Keep your original numeric field logic for asthma
        const numericFields = new Set([
            'Age', 'BMI', 'FEV1', 'FVC', 'PEF', 'Oxygen_Saturation',
            'Respiratory_Rate', 'Heart_Rate', 'Air_Pollution_Level',
            'FEV1_FVC_Ratio', 'Hospital_Visits', 'Wheezing', 'Cough', 'Shortness_of_Breath', 'Chest_Tightness',
            'Allergen_Exposure', 'Family_History_Asthma'
        ]);
        setForm((prev) => ({
            ...prev,
            [name]: numericFields.has(name) ? (value === '' ? '' : Number(value)) : value
        }));
    };


    const predictDisease = async () => {
        try {
            setError(''); setPredicting(true);
            const token = localStorage.getItem('token');
            const headers = { 'Content-Type': 'application/json' };
            if (token) headers['Authorization'] = `Bearer ${token}`;

            const res = await fetch(`${API_BASE_URL}/predict_asthma/`, { // Use specific asthma endpoint
                method: 'POST',
                headers: headers,
                body: JSON.stringify(form) // Send asthma form data
            });
            if (!res.ok) throw new Error(`Predict fail: ${await res.text()}`);
            const result = await res.json(); 
            setPrediction(result);
            
            // Update user profile with prediction result
            if (result && result.risk_level) {
                await updatePredictionSummary('asthma', result.risk_level);
            }
        } catch (e) { setError(e.message || 'Prediction error'); } finally { setPredicting(false); }
    }

    const submitPatient = async (e) => {
        e.preventDefault();
        try {
            setError(''); setLoading(true);
            // Prepare data: remove fields not needed for backend create/update
            const patientData = { ...form };
            delete patientData.id; // Ensure ID is not sent on create/update
            delete patientData.Asthma_Diagnosis; // Let backend handle prediction

            const endpoint = editingPatient
                ? `${API_BASE_URL}/patients/${editingPatient.id}` // Asthma PUT
                : `${API_BASE_URL}/patients/`; // Asthma POST
            const method = editingPatient ? 'PUT' : 'POST';

            const res = await fetch(endpoint, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(patientData) // Send prepared asthma form data
            });
            if (!res.ok) throw new Error(`Save fail: ${await res.text()}`);
            setEditingPatient(null); setForm(initialFormState); setPrediction(null);
            await loadPatients();
        } catch (e) { setError(e.message || 'Failed to save'); } finally { setLoading(false); }
    }

    // --- JSX for Asthma Section ---
    return (
        <div style={{ position: 'relative', zIndex: 10 }}>
            <h2>Asthma Patient Management & Prediction</h2>
            <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
                <Button onClick={loadPatients} disabled={loading}>
                    {loading ? 'Loading…' : 'Refresh List'}
                </Button>
                {patients.length > 0 && (
                    <Button variant="outline" onClick={deleteAllPatients} disabled={loading} style={{ color: '#dc2626', borderColor: '#dc2626' }}>
                        {loading ? 'Deleting…' : 'Delete All Asthma Patients'}
                    </Button>
                )}
            </div>
            <h3 style={{ marginTop: 8, color: 'white' }}>
                {editingPatient ? `Edit Asthma Patient #${editingPatient.id}` : 'Create Asthma Patient'}
            </h3>
            {/* --- Tabs --- */}
            <div style={{ display: 'flex', gap: 8, margin: '8px 0 12px 0', flexWrap: 'wrap' }}>
                {tabs.map((t) => (
                    <Button key={t} type="button" onClick={() => setCurrentTab(t)}
                        variant={currentTab === t ? 'primary' : 'outline'} style={{ padding: '6px 10px' }}>
                        {t}
                    </Button>
                ))}
            </div>

            {/* --- Asthma Form --- */}
            {/* *** THIS IS THE FULL FORM JSX *** */}
            <form onSubmit={submitPatient} style={{ display: 'grid', gap: 16, marginBottom: 24 }}>
                {currentTab === 'Demographics' && (
                    <Fieldset legend="Demographics">
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                            <Field label="Age" labelColor="#F7E5A6"><Input type="number" name="Age" value={form.Age} onChange={handleChange} required /></Field>
                            <Field label="Gender" labelColor="#F7E5A6"><Select name="Gender" value={form.Gender} onChange={handleChange}>
                                <option>Male</option>
                                <option>Female</option>
                                <option>Other</option>
                            </Select></Field>
                            <Field label="Smoking History" labelColor="#F7E5A6"><Select name="Smoking_History" value={form.Smoking_History} onChange={handleChange}>
                                <option>Never</option>
                                <option>Former</option>
                                <option>Current</option>
                            </Select></Field>
                            <Field label="BMI" labelColor="#F7E5A6"><Input type="number" step="0.1" name="BMI" value={form.BMI} onChange={handleChange} required /></Field>
                        </div>
                    </Fieldset>
                )}

                {currentTab === 'Spirometry' && (
                    <Fieldset legend="Spirometry">
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                            <Field label="FEV1" labelColor="#F7E5A6"><Input type="number" step="0.1" name="FEV1" value={form.FEV1} onChange={handleChange} required /></Field>
                            <Field label="FVC" labelColor="#F7E5A6"><Input type="number" step="0.1" name="FVC" value={form.FVC} onChange={handleChange} required /></Field>
                            <Field label="PEF" labelColor="#F7E5A6"><Input type="number" step="0.1" name="PEF" value={form.PEF} onChange={handleChange} required /></Field>
                            <Field label="Oxygen Saturation" labelColor="#F7E5A6"><Input type="number" step="0.1" name="Oxygen_Saturation" value={form.Oxygen_Saturation} onChange={handleChange} required /></Field>
                            <Field label="FEV1/FVC Ratio" labelColor="#F7E5A6"><Input type="number" step="0.1" name="FEV1_FVC_Ratio" value={form.FEV1_FVC_Ratio} onChange={handleChange} required /></Field>
                        </div>
                    </Fieldset>
                )}

                {currentTab === 'Clinical Data' && (
                    <Fieldset legend="Clinical Data">
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px 32px' }}>
                            {/* Left Column */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                <Field label="Respiratory Rate" labelColor="#F7E5A6"><Input type="number" name="Respiratory_Rate" value={form.Respiratory_Rate} onChange={handleChange} required /></Field>
                                <Field label="Heart Rate" labelColor="#F7E5A6"><Input type="number" name="Heart_Rate" value={form.Heart_Rate} onChange={handleChange} required /></Field>
                                <Field label="Wheezing" labelColor="#F7E5A6"><Select name="Wheezing" value={form.Wheezing} onChange={handleChange}>
                                    <option value={0}>No</option>
                                    <option value={1}>Yes</option>
                                </Select></Field>
                                <Field label="Cough" labelColor="#F7E5A6"><Select name="Cough" value={form.Cough} onChange={handleChange}>
                                    <option value={0}>No</option>
                                    <option value={1}>Yes</option>
                                </Select></Field>
                                <Field label="Shortness of Breath" labelColor="#F7E5A6"><Select name="Shortness_of_Breath" value={form.Shortness_of_Breath} onChange={handleChange}>
                                    <option value={0}>No</option>
                                    <option value={1}>Yes</option>
                                </Select></Field>
                            </div>
                            {/* Right Column */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                <Field label="Chest Tightness" labelColor="#F7E5A6"><Select name="Chest_Tightness" value={form.Chest_Tightness} onChange={handleChange}>
                                    <option value={0}>No</option>
                                    <option value={1}>Yes</option>
                                </Select></Field>
                                <Field label="Allergen Exposure" labelColor="#F7E5A6"><Select name="Allergen_Exposure" value={form.Allergen_Exposure} onChange={handleChange}>
                                    <option value={0}>No</option>
                                    <option value={1}>Yes</option>
                                </Select></Field>
                                <Field label="Air Pollution Level" labelColor="#F7E5A6"><Input type="number" step="0.1" name="Air_Pollution_Level" value={form.Air_Pollution_Level} onChange={handleChange} required /></Field>
                                <Field label="Family History of Asthma" labelColor="#F7E5A6"><Select name="Family_History_Asthma" value={form.Family_History_Asthma} onChange={handleChange}>
                                    <option value={0}>No</option>
                                    <option value={1}>Yes</option>
                                </Select></Field>
                            </div>
                        </div>
                    </Fieldset>
                )}

                {currentTab === 'Outcomes' && (
                    <Fieldset legend="Outcomes">
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                            <Field label="Hospital Visits" labelColor="#F7E5A6"><Input type="number" name="Hospital_Visits" value={form.Hospital_Visits} onChange={handleChange} required /></Field>
                        </div>
                        <div style={{ marginTop: 16, padding: 12, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8 }}>
                            <p style={{ margin: 0, fontSize: 14, color: '#475569' }}>
                                <strong>Note:</strong> Asthma diagnosis will be automatically predicted based on the patient's medical data when you create or update the patient record.
                            </p>
                        </div>
                    </Fieldset>
                )}
                {/* *** END OF ASTHMA FORM JSX *** */}

                {/* --- Form Actions --- */}
                <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between', flexWrap: 'wrap', marginTop: 16, borderTop: '1px solid #e2e8f0', paddingTop: 16 }}>
                    <div> {/* Tab Navigation */}
                        <Button type="button" variant="outline" disabled={tabs.indexOf(currentTab) === 0} onClick={() => setCurrentTab(tabs[tabs.indexOf(currentTab) - 1])}>Previous</Button>
                        <Button type="button" style={{ marginLeft: 8 }} disabled={tabs.indexOf(currentTab) === tabs.length - 1} onClick={() => setCurrentTab(tabs[tabs.indexOf(currentTab) + 1])}>Next</Button>
                    </div>
                    <div> {/* Main Actions */}
                        <Button type="button" variant="outline" onClick={predictDisease} disabled={predicting || loading}>
                            {predicting ? 'Predicting…' : 'Predict Asthma'}
                        </Button>
                        {editingPatient ? (
                            <>
                                <Button type="submit" disabled={loading} style={{ marginLeft: 8 }}>Update Patient</Button>
                                <Button type="button" variant="outline" style={{ marginLeft: 8 }} onClick={cancelEdit}>Cancel Edit</Button>
                            </>
                        ) : (
                            <Button type="submit" disabled={loading} style={{ marginLeft: 8 }}>Create Patient</Button>
                        )}
                    </div>
                </div>
            </form>

            {/* --- Prediction & Error Display --- */}
            {error && <div style={{ color: 'red', marginBottom: 12, padding: 12, background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8 }}>Error: {error}</div>}
            {prediction && (
                <div style={{
                    marginBottom: 16, padding: 16,
                    background: prediction.prediction === 1 ? '#fef2f2' : '#f0fdf4',
                    border: `1px solid ${prediction.prediction === 1 ? '#fecaca' : '#bbf7d0'}`,
                    borderRadius: 8
                }}>
                    <h4 style={{ margin: '0 0 8px 0', color: prediction.prediction === 1 ? '#dc2626' : '#16a34a' }}>
                        Prediction: {prediction.prediction_text}
                    </h4>
                    <p style={{ margin: 0, color: '#6b7280' }}>
                        Confidence: {(prediction.confidence * 100).toFixed(1)}%
                        {prediction.error && <span style={{ color: '#dc2626' }}> - {prediction.error}</span>}
                    </p>
                    <p style={{ margin: 0, marginTop: 6, color: '#1e3a8a', fontWeight: 'bold' }}>
                        Risk Level: {prediction.risk_level}
                    </p>
                </div>
            )}

            {/* --- Asthma Patient Table --- */}
            <h3>Saved Asthma Patients</h3>
            {loading && patients.length > 0 && <p>Loading patients...</p>}
            {patients.length > 0 && (
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ minWidth: 900, width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr> {/* Keep your existing asthma table headers */}
                                <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: '8px 4px' }}>ID</th>
                                <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: '8px 4px' }}>Age</th>
                                <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: '8px 4px' }}>Gender</th>
                                <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: '8px 4px' }}>BMI</th>
                                <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: '8px 4px' }}>Asthma Diagnosis</th>
                                <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: '8px 4px' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {patients.map((p) => (
                                <tr key={p.id}>
                                    <td style={{ borderBottom: '1px solid #eee', padding: '6px 4px' }}>{p.id}</td>
                                    <td style={{ borderBottom: '1px solid #eee', padding: '6px 4px' }}>{p.Age}</td>
                                    <td style={{ borderBottom: '1px solid #eee', padding: '6px 4px' }}>{p.Gender}</td>
                                    <td style={{ borderBottom: '1px solid #eee', padding: '6px 4px' }}>{p.BMI?.toFixed(2) ?? 'N/A'}</td>
                                    <td style={{ borderBottom: '1px solid #eee', padding: '6px 4px' }}>
                                        <span style={{ color: p.Asthma_Diagnosis === 1 ? '#dc2626' : '#16a34a', fontWeight: 'bold' }}>
                                            {p.Asthma_Diagnosis === 1 ? 'Asthma' : 'No Asthma'}
                                        </span>
                                    </td>
                                    <td style={{ borderBottom: '1px solid #eee', padding: '6px 4px' }}>
                                        <div style={{ display: 'flex', gap: 4 }}>
                                            <Button onClick={() => editPatient(p)} variant="outline" style={{ padding: '4px 8px', fontSize: '12px' }}>Edit</Button>
                                            <Button onClick={() => deletePatient(p.id)} variant="outline" style={{ padding: '4px 8px', fontSize: '12px', color: 'red', borderColor: 'red' }}>Delete</Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {!loading && patients.length === 0 && <p>No asthma patients saved yet.</p>}
        </div>
    );
};


// ======================================================================
//        HEART DISEASE COMPONENT (New logic)
// ======================================================================
const HeartDiseaseSection = () => {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [prediction, setPrediction] = useState(null);
    const [predicting, setPredicting] = useState(false);
    const [editingPatient, setEditingPatient] = useState(null);

    // Initial state matching HeartPatientCreateInput schema
    const initialFormState = {
        age: 0, sex: 1, cp: 0, trestbps: 0, chol: 0, fbs: 0,
        restecg: 0, thalach: 0, exang: 0, oldpeak: 0, slope: 0, ca: 0, thal: 0 // Using common defaults
    };
    const [form, setForm] = useState(initialFormState);

    const loadHeartPatients = async () => {
        try {
            setError(''); setLoading(true);
            const res = await fetch(`${API_BASE_URL}/heart_patients/`); // Heart GET endpoint
            if (!res.ok) throw new Error(`Failed fetch: ${res.status}`);
            const data = await res.json(); setPatients(data);
        } catch (e) { setError(e.message || 'Failed to load heart patients'); } finally { setLoading(false); }
    }

    const deleteHeartPatient = async (id) => {
        if (!confirm(`Delete heart patient ${id}?`)) return;
        try {
            setError(''); setLoading(true);
            const res = await fetch(`${API_BASE_URL}/heart_patients/${id}`, { method: 'DELETE' }); // Heart DELETE
            if (!res.ok) throw new Error(`Delete failed: ${res.status}`);
            await loadHeartPatients();
        } catch (e) { setError(e.message || 'Failed to delete'); } finally { setLoading(false); }
    }

    const editHeartPatient = (patient) => {
        setEditingPatient(patient);
        // Map ALL DB fields to form state, using defaults if a field is missing
        const editFormState = { ...initialFormState };
        for (const key in initialFormState) {
            if (patient.hasOwnProperty(key)) {
                editFormState[key] = patient[key];
            }
        }
        setForm(editFormState);
        setPrediction(null); // Clear previous prediction when editing
    }


    const cancelEdit = () => {
        setEditingPatient(null);
        setForm(initialFormState);
        setPrediction(null);
    }

    useEffect(() => { loadHeartPatients(); }, []);

    const handleChange = (e) => {
        const { name, value, type } = e.target;
        let processedValue = value;

        // Convert specific fields to numbers based on their type or name
        if (type === 'number' || ['age', 'sex', 'cp', 'trestbps', 'chol', 'fbs', 'restecg', 'thalach', 'exang', 'slope', 'ca', 'thal'].includes(name)) {
            // Handle float for oldpeak, int for others
            processedValue = name === 'oldpeak' ? parseFloat(value) : parseInt(value);
            if (isNaN(processedValue)) {
                // If input is cleared or invalid, reset to a default or handle as needed
                processedValue = (name === 'oldpeak') ? 0.0 : 0;
            }
        }

        setForm((prev) => ({ ...prev, [name]: processedValue }));
    };


    const predictHeartDisease = async () => {
        try {
            setError(''); setPredicting(true);
            const token = localStorage.getItem('token');
            const headers = { 'Content-Type': 'application/json' };
            if (token) headers['Authorization'] = `Bearer ${token}`;

            const res = await fetch(`${API_BASE_URL}/predict_heart/`, { // Heart predict endpoint
                method: 'POST',
                headers: headers,
                body: JSON.stringify(form) // Send heart form data
            });
            if (!res.ok) throw new Error(`Predict fail: ${await res.text()}`);
            const result = await res.json(); 
            setPrediction(result);
            
            // Update user profile with prediction result
            if (result && result.risk_level) {
                await updatePredictionSummary('heart', result.risk_level);
            }
        } catch (e) { setError(e.message || 'Prediction error'); } finally { setPredicting(false); }
    }

    const submitHeartPatient = async (e) => {
        e.preventDefault();
        try {
            setError(''); setLoading(true);
            // Prepare data - ensure it matches HeartPatientCreateInput
            const patientData = { ...form };
            // No need to delete id/diagnosis here as they aren't in HeartPatientCreateInput

            const endpoint = editingPatient
                ? `${API_BASE_URL}/heart_patients/${editingPatient.id}` // Heart PUT
                : `${API_BASE_URL}/heart_patients/`; // Heart POST
            const method = editingPatient ? 'PUT' : 'POST';

            const res = await fetch(endpoint, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(patientData) // Send heart form data
            });
            if (!res.ok) throw new Error(`Save fail: ${await res.text()}`);
            setEditingPatient(null); setForm(initialFormState); setPrediction(null);
            await loadHeartPatients();
        } catch (e) { setError(e.message || 'Failed to save'); } finally { setLoading(false); }
    }


    // --- JSX for Heart Disease Section ---
    return (
        <div style={{ position: 'relative', zIndex: 10 }}>
            <h2>Heart Disease Management & Prediction</h2>

            <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
                <Button onClick={loadHeartPatients} disabled={loading}>
                    {loading ? 'Loading…' : 'Refresh List'}
                </Button>
                {/* Optional: Add Delete All button if needed */}
            </div>
            <h3 style={{ marginTop: 8 }}>
                {editingPatient ? `Edit Heart Patient #${editingPatient.id}` : 'Create Heart Patient'}
            </h3>


            {/* --- Heart Disease Form --- */}
            <form onSubmit={submitHeartPatient} style={{ display: 'grid', gap: 16, marginBottom: 24 }}>
                <Fieldset legend="Heart Patient Vitals" LabelColor="White">
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px 32px' }}>
                        {/* Left Column */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <Field label="Age" labelColor="#F7E5A6"><Input type="number" name="age" value={form.age} onChange={handleChange} required min="1" /></Field>
                            <Field label="Sex" labelColor="#F7E5A6"><Select name="sex" value={form.sex} onChange={handleChange}><option value={1}>Male</option><option value={0}>Female</option></Select></Field>
                            <Field label="Chest Pain (cp)" labelColor="#F7E5A6"><Select name="cp" value={form.cp} onChange={handleChange}><option value={0}>Typical Angina</option><option value={1}>Atypical Angina</option><option value={2}>Non-anginal Pain</option><option value={3}>Asymptomatic</option></Select></Field>
                            <Field label="Resting BP (trestbps)" labelColor="#F7E5A6"><Input type="number" name="trestbps" value={form.trestbps} onChange={handleChange} required min="50" /></Field>
                            <Field label="Cholesterol (chol)" labelColor="#F7E5A6"><Input type="number" name="chol" value={form.chol} onChange={handleChange} required min="50" /></Field>
                            <Field label="Fasting BS > 120 (fbs)" labelColor="#F7E5A6"><Select name="fbs" value={form.fbs} onChange={handleChange}><option value={0}>No</option><option value={1}>Yes</option></Select></Field>
                            <Field label="Rest ECG (restecg)" labelColor="#F7E5A6"><Select name="restecg" value={form.restecg} onChange={handleChange}><option value={0}>Normal</option><option value={1}>ST-T Abnormality</option><option value={2}>LV Hypertrophy</option></Select></Field>
                        </div>
                        {/* Right Column */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <Field label="Max Heart Rate (thalach)" labelColor="#F7E5A6"><Input type="number" name="thalach" value={form.thalach} onChange={handleChange} required min="50" /></Field>
                            <Field label="Exercise Angina (exang)" labelColor="#F7E5A6"><Select name="exang" value={form.exang} onChange={handleChange}><option value={0}>No</option><option value={1}>Yes</option></Select></Field>
                            <Field label="Oldpeak (ST depr)" labelColor="#F7E5A6"><Input type="number" step="0.1" name="oldpeak" value={form.oldpeak} onChange={handleChange} required min="0" /></Field>
                            <Field label="Slope" labelColor="#F7E5A6"><Select name="slope" value={form.slope} onChange={handleChange}><option value={0}>Upsloping</option><option value={1}>Flat</option><option value={2}>Downsloping</option></Select></Field>
                            <Field label="Num Vessels colored (ca)" labelColor="#F7E5A6"><Input type="number" name="ca" value={form.ca} onChange={handleChange} min="0" max="4" required /></Field>
                            <Field label="Thal Stress Test (thal)" labelColor="#F7E5A6"><Select name="thal" value={form.thal} onChange={handleChange}><option value={0}>N/A</option><option value={1}>Normal</option><option value={2}>Fixed Defect</option><option value={3}>Reversible Defect</option></Select></Field>
                        </div>
                    </div>
                </Fieldset>
                {/* --- Form Actions --- */}
                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap', marginTop: 16, borderTop: '1px solid #e2e8f0', paddingTop: 16 }}>
                    <Button type="button" variant="outline" onClick={predictHeartDisease} disabled={predicting || loading}>
                        {predicting ? 'Predicting…' : 'Predict Heart Disease'}
                    </Button>
                    {editingPatient ? (
                        <>
                            <Button type="submit" disabled={loading}>Update Patient</Button>
                            <Button type="button" variant="outline" onClick={cancelEdit} disabled={loading}>Cancel Edit</Button>
                        </>
                    ) : (
                        <Button type="submit" disabled={loading}>Create Patient</Button>
                    )}
                </div>
            </form>

            {/* --- Prediction & Error Display --- */}
            {error && <div style={{ color: 'red', marginBottom: 12, padding: 12, background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8 }}>Error: {error}</div>}
            {prediction && (
                <div style={{
                    marginBottom: 16, padding: 16,
                    background: prediction.prediction === 1 ? '#fef2f2' : '#f0fdf4',
                    border: `1px solid ${prediction.prediction === 1 ? '#fecaca' : '#bbf7d0'}`,
                    borderRadius: 8
                }}>
                    <h4 style={{ margin: '0 0 8px 0', color: prediction.prediction === 1 ? '#dc2626' : '#16a34a' }}>
                        Prediction: {prediction.prediction_text}
                    </h4>
                    <p style={{ margin: 0, color: '#6b7280' }}>
                        Confidence: {(prediction.confidence * 100).toFixed(1)}%
                        {prediction.error && <span style={{ color: '#dc2626' }}> - {prediction.error}</span>}
                    </p>
                    <p style={{ margin: 0, marginTop: 6, color: '#1e3a8a', fontWeight: 'bold' }}>
                        Risk Level: {prediction.risk_level}
                    </p>
                </div>
            )}


            {/* --- Heart Patient Table --- */}
            <h3>Saved Heart Patients</h3>
            {loading && patients.length > 0 && <p>Loading patients...</p>}
            {patients.length > 0 && (
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ minWidth: 900, width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr> {/* Add relevant heart disease headers */}
                                <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: '8px 4px' }}>ID</th>
                                <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: '8px 4px' }}>Age</th>
                                <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: '8px 4px' }}>Sex</th>
                                <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: '8px 4px' }}>Chest Pain</th>
                                <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: '8px 4px' }}>Rest BP</th>
                                <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: '8px 4px' }}>Chol</th>
                                <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: '8px 4px' }}>Diagnosis</th>
                                <th style={{ textAlign: 'left', borderBottom: '1px solid #ccc', padding: '8px 4px' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {patients.map((p) => (
                                <tr key={p.id}>
                                    <td style={{ borderBottom: '1px solid #eee', padding: '6px 4px' }}>{p.id}</td>
                                    <td style={{ borderBottom: '1px solid #eee', padding: '6px 4px' }}>{p.age}</td>
                                    <td style={{ borderBottom: '1px solid #eee', padding: '6px 4px' }}>{p.sex === 1 ? 'Male' : 'Female'}</td>
                                    <td style={{ borderBottom: '1px solid #eee', padding: '6px 4px' }}>{p.cp}</td>
                                    <td style={{ borderBottom: '1px solid #eee', padding: '6px 4px' }}>{p.trestbps}</td>
                                    <td style={{ borderBottom: '1px solid #eee', padding: '6px 4px' }}>{p.chol}</td>
                                    <td style={{ borderBottom: '1px solid #eee', padding: '6px 4px' }}>
                                        <span style={{ color: p.Heart_Disease_Diagnosis === 1 ? '#dc2626' : '#16a34a', fontWeight: 'bold' }}>
                                            {p.Heart_Disease_Diagnosis === 1 ? 'Heart Disease' : 'No Heart Disease'}
                                        </span>
                                    </td>
                                    <td style={{ borderBottom: '1px solid #eee', padding: '6px 4px' }}>
                                        <div style={{ display: 'flex', gap: 4 }}>
                                            <Button onClick={() => editHeartPatient(p)} variant="outline" style={{ padding: '4px 8px', fontSize: '12px' }}>Edit</Button>
                                            <Button onClick={() => deleteHeartPatient(p.id)} variant="outline" style={{ padding: '4px 8px', fontSize: '12px', color: 'red', borderColor: 'red' }}>Delete</Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {!loading && patients.length === 0 && <p>No heart patients saved yet.</p>}
        </div>
    );
};


// ======================================================================
//        MAIN APP COMPONENT (Handles selection)
// ======================================================================
function App() {
    const [currentView, setCurrentView] = useState('landing'); // 'landing' | 'login' | 'signup' | 'dashboard'
    const [predictionMode, setPredictionMode] = useState(null); // 'asthma', 'heart', or null
    // const [showLandingPage, setShowLandingPage] = useState(true); // Replaced by currentView

    const handleGetStarted = () => {
        // setShowLandingPage(false);
        setCurrentView('dashboard');
    };

    const handleSignInClick = () => {
        setCurrentView('login');
    };

    const handleLoginSuccess = () => {
        setCurrentView('dashboard');
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        setCurrentView('landing');
    };

    // Show landing page
    if (currentView === 'landing') {
        return (
            <>
                <ShaderBackground />
                <div style={{ position: 'relative', zIndex: 10 }}>
                    <LandingPage
                        onGetStarted={handleGetStarted}
                        onSignIn={handleSignInClick}
                        onProfileClick={() => setCurrentView('profile')}
                    />
                </div>
            </>
        );
    }

    if (currentView === 'login') {
        return (
            <>
                <ShaderBackground />
                <div style={{ position: 'relative', zIndex: 10, display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                    <Login
                        onLoginSuccess={handleLoginSuccess}
                        onSwitchToSignup={() => setCurrentView('signup')}
                        onBack={() => setCurrentView('landing')}
                    />
                </div>
            </>
        );
    }

    if (currentView === 'signup') {
        return (
            <>
                <ShaderBackground />
                <div style={{ position: 'relative', zIndex: 10, display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                    <Signup
                        onSignupSuccess={() => setCurrentView('login')}
                        onSwitchToLogin={() => setCurrentView('login')}
                        onBack={() => setCurrentView('landing')}
                    />
                </div>
            </>
        );
    }

    if (currentView === 'profile') {
        return (
            <>
                <ShaderBackground />
                <div style={{ position: 'relative', zIndex: 10 }}>
                    <div style={{ position: 'absolute', top: 20, left: 20, zIndex: 50 }}>
                        <Button
                            variant="outline"
                            onClick={() => {
                                if (localStorage.getItem('token')) {
                                    setCurrentView('dashboard');
                                } else {
                                    setCurrentView('landing');
                                }
                            }}
                            style={{ background: 'white', color: 'black', border: 'none' }}
                        >
                            Back
                        </Button>
                    </div>
                    <UserProfile onNavigate={(view) => setCurrentView(view)} />
                </div>
            </>
        );
    }

    if (currentView === 'digital-twin') {
        return (
            <>
                <ShaderBackground />
                <div style={{ position: 'relative', zIndex: 10 }}>
                    <div style={{ position: 'absolute', top: 20, left: 20, zIndex: 50 }}>
                        <Button
                            variant="outline"
                            onClick={() => {
                                if (localStorage.getItem('token')) {
                                    setCurrentView('dashboard');
                                } else {
                                    setCurrentView('landing');
                                }
                            }}
                            style={{ background: 'white', color: 'black', border: 'none' }}
                        >
                            ← Back to Dashboard
                        </Button>
                    </div>
                    <DigitalTwinPage />
                </div>
            </>
        );
    }

    return (
        <>
            {/* 🔥 The shader is global and always behind everything */}
            <ShaderBackground />

            {/* 🔥 Main UI on top of the shader */}
            <div
                className="patient-form"
                style={{
                    position: "relative",
                    zIndex: 10,
                    width: "100vw",
                    height: "100vh",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    padding: "20px",
                    boxSizing: "border-box",
                }}
            >



                {/* -------------------- */}
                {/*  MODE NOT SELECTED   */}
                {/* -------------------- */}
                {!predictionMode && (
                    <div
                        style={{
                            display: "flex",
                            gap: "40px",
                            alignItems: "flex-start",
                            justifyContent: "center",
                            width: "100%",
                            flexWrap: "wrap",
                            padding: "20px",
                            boxSizing: "border-box",
                        }}
                    >
                        {/* LEFT: Disease Selection Panel */}
                        <div
                            style={{
                                textAlign: "center",
                                maxWidth: "500px",
                                width: "100%",
                                background: "rgba(255,255,255,0.12)",
                                padding: "24px",
                                borderRadius: "12px",
                                border: "1px solid rgba(255,255,255,0.2)",
                            }}
                        >
                            <h2 style={{ color: "white" }}>Disease Prediction Portal</h2>
                            <p style={{ color: "white" }}>
                                Select a disease to manage or predict:
                            </p>

                            <div
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "12px",
                                    marginTop: "18px",
                                }}
                            >
                                <Button
                                    onClick={() => setPredictionMode("asthma")}
                                    style={{
                                        padding: "12px",
                                        fontSize: "1.1em",
                                        minWidth: "280px",
                                    }}
                                >
                                    Asthma Prediction & Management
                                </Button>

                                <Button
                                    onClick={() => setPredictionMode("heart")}
                                    style={{
                                        padding: "12px",
                                        fontSize: "1.1em",
                                        minWidth: "280px",
                                    }}
                                >
                                    Heart Disease Prediction & Management
                                </Button>
                            </div>
                        </div>

                        {/* RIGHT: AI Coach Panel - REMOVED from here, moved to global */}
                    </div>
                )}


                {/* -------------------- */}
                {/*  MODE SELECTED       */}
                {/* -------------------- */}
                {predictionMode && (
                    <>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                            <Button
                                variant="outline"
                                onClick={() => setPredictionMode(null)}
                            >
                                ← Back to Disease Selection
                            </Button>
                        </div>

                        {predictionMode === "asthma" && <AsthmaSection />}
                        {predictionMode === "heart" && <HeartDiseaseSection />}
                    </>
                )}
            </div>

            <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 50, display: 'flex', gap: 10 }}>
                <Button onClick={() => setCurrentView('profile')} variant="outline" style={{ background: 'rgba(0,0,0,0.5)', color: 'white', border: '1px solid rgba(255,255,255,0.2)' }}>
                    My Profile
                </Button>
                <Button onClick={handleLogout} variant="outline" style={{ background: 'rgba(0,0,0,0.5)', color: 'white', border: '1px solid rgba(255,255,255,0.2)' }}>
                    Sign Out
                </Button>
            </div>

            {/* 🔥 Global Floating Coach Panel */}
            <CoachPanel />
        </>
    );
}
export default App;