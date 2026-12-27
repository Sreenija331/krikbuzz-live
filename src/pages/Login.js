
import React, { useState } from "react";
import api from "../services/api";

function Login() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const response = await api.post("/auth/login", {
                email: email,
                password: password
            });

            const token = response.data.token;
            const user = response.data.user;

            // Store token and user details
            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(user));

            alert("Login successful!");

            console.log("Logged-in user:", user);

        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || "Login failed!");
        }
    };

    return (
        <div>
            <h2>Welcome Back to Krikbuzz Live!</h2>

            <form onSubmit={handleLogin}>

                <div>
                    <label>Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email"
                        required
                    />
                </div>

                <br />

                <div>
                    <label>Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        required
                    />
                </div>

                <br />

                <button type="submit">Login</button>

            </form>
        </div>
    );
}

export default Login;
