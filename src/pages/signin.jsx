import { useState } from "react";
import Button from "../UI/Button";
import { Field, Input } from "../UI/Field";

function Signup({ onSignupSuccess, onSwitchToLogin, onBack }) {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSignup = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/auth/create-account`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password }),
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.detail || "Signup failed");
            }

            alert("Signup successful! Please login.");
            onSignupSuccess();
        } catch (err) {
            setError(err.message || "Signup failed!");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            width: "100%",
            maxWidth: "400px",
            padding: "40px",
            background: "rgba(255, 255, 255, 0.1)",
            backdropFilter: "blur(12px)",
            borderRadius: "16px",
            border: "1px solid rgba(255, 255, 255, 0.2)",
            boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.37)"
        }}>
            <h2 style={{ color: "white", marginBottom: "24px", textAlign: "center", fontSize: "2rem" }}>Create Account</h2>

            {error && <div style={{
                color: "#ff8888",
                marginBottom: "16px",
                padding: "10px",
                background: "rgba(255, 0, 0, 0.1)",
                borderRadius: "8px",
                border: "1px solid rgba(255, 0, 0, 0.2)",
                textAlign: "center"
            }}>{error}</div>}

            <form onSubmit={handleSignup} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                <Field label="Full Name" labelColor="white">
                    <Input
                        type="text"
                        placeholder="John Doe"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        style={{ height: '45px' }}
                    />
                </Field>

                <Field label="Email" labelColor="white">
                    <Input
                        type="email"
                        placeholder="your@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        style={{ height: '45px' }}
                    />
                </Field>

                <Field label="Password" labelColor="white">
                    <Input
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        style={{ height: '45px' }}
                    />
                </Field>

                <Button type="submit" disabled={loading} style={{ marginTop: "10px", padding: '12px' }}>
                    {loading ? "Creating Account..." : "Sign Up"}
                </Button>
            </form>

            <div style={{ marginTop: "24px", textAlign: "center", color: "rgba(255,255,255,0.7)" }}>
                Already have an account?{" "}
                <button
                    onClick={onSwitchToLogin}
                    style={{
                        background: "none",
                        border: "none",
                        color: "#60a5fa",
                        cursor: "pointer",
                        fontWeight: "bold",
                        textDecoration: "underline"
                    }}
                >
                    Sign In
                </button>
            </div>
            <div style={{ marginTop: "16px", textAlign: "center" }}>
                <button
                    onClick={onBack}
                    style={{
                        background: "none",
                        border: "none",
                        color: "rgba(255,255,255,0.5)",
                        cursor: "pointer",
                        fontSize: "0.9rem"
                    }}
                >
                    ← Back to Home
                </button>
            </div>
        </div>
    );
}

export default Signup;
