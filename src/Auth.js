
import React, { useState } from "react";
import api from "./services/api";

function Auth({ onLogin }) {

    const [isSignup, setIsSignup] = useState(false);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const endpoint = isSignup
                ? "/auth/signup"
                : "/auth/login";

            const body = isSignup
                ? { name, email, password }
                : { email, password };

            const response = await api.post(endpoint, body);

            localStorage.setItem("token", response.data.token);
            localStorage.setItem("user", JSON.stringify(response.data.user));

            onLogin(response.data.user);

        } catch (err) {

            const responseData = err.response?.data;

            if (typeof responseData === "string") {
                setError(responseData);
            } else if (responseData?.message) {
                setError(responseData.message);
            } else if (responseData?.error) {
                setError(responseData.error);
            } else {
                setError(
                    err.message || "Authentication failed. Please try again."
                );
            }

            console.log("Authentication error:", responseData);

        } finally {
            setLoading(false);
        }
    };

    const switchMode = () => {
        setIsSignup(!isSignup);
        setError("");
        setName("");
        setEmail("");
        setPassword("");
    };

    return (
        <div className="auth-page">

            <div className="auth-card">

                <div className="auth-brand-icon">
                    🏏
                </div>

                <h1 className="auth-brand">
                    Krikbuzz <span>Live</span>
                </h1>

                <p className="auth-tagline">
                    YOUR LIVE CRICKET EXPERIENCE
                </p>

                <div className="auth-divider"></div>

                <h2 className="auth-title">
                    {isSignup ? "Create Account" : "Welcome Back!"}
                </h2>

                <p className="auth-subtitle">
                    {isSignup
                        ? "Join the action and connect with cricket fans."
                        : "Login to follow every moment of the match."}
                </p>

                <form onSubmit={handleSubmit} className="auth-form">

                    {isSignup && (
                        <div className="auth-field">
                            <label htmlFor="auth-name">Full Name</label>
                            <input
                                id="auth-name"
                                type="text"
                                placeholder="Enter your full name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                autoComplete="name"
                                required
                            />
                        </div>
                    )}

                    <div className="auth-field">
                        <label htmlFor="auth-email">Email Address</label>
                        <input
                            id="auth-email"
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            required
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="auth-password">Password</label>
                        <input
                            id="auth-password"
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete={isSignup ? "new-password" : "current-password"}
                            required
                        />
                    </div>

                    {error && (
                        <div className="auth-error" role="alert">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Please wait..."
                            : isSignup
                                ? "Create Account"
                                : "Login"}
                    </button>

                </form>

                <div className="auth-switch">
                    <span>
                        {isSignup
                            ? "Already have an account?"
                            : "Don't have an account?"}
                    </span>

                    <button
                        type="button"
                        onClick={switchMode}
                        disabled={loading}
                    >
                        {isSignup ? "Login" : "Sign Up"}
                    </button>
                </div>

                <p className="auth-footer">
                    Experience every ball. Live every moment.
                </p>

            </div>

        </div>
    );
}

export default Auth;
