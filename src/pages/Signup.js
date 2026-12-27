
import React, { useState } from "react";
import api from "../services/api";

function Signup() {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSignup = async (e) => {
        e.preventDefault();

        try {
            const response = await api.post("/auth/signup", {
                name: name,
                email: email,
                password: password
            });

            alert("Signup successful!");

            console.log(response.data);

        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || "Signup failed!");
        }
    };

    return (
        <div>
            <h2>Create Your Krikbuzz Account</h2>

            <form onSubmit={handleSignup}>

                <div>
                    <label>Name</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your name"
                        required
                    />
                </div>

                <br />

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

                <button type="submit">Sign Up</button>

            </form>
        </div>
    );
}

export default Signup;
