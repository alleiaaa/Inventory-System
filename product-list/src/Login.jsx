import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import { supabase } from "./supabaseClient";

export default function LogIn() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const navigate = useNavigate();

    const handleLogIn = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) {
                setMessage(error.message);
            } else {
                setMessage("Log in successful! Redirecting...");
                setTimeout(() => { navigate("/suppliers"); }, 2000);
            }
        } catch (error) {
            setMessage(error.message);
        }
        setLoading(false);
    };

    return (
        <div className="auth-wrapper">
            <div className="auth-card">
                <h2>Welcome back</h2>
                <p className="auth-subtitle">Log in to your account to continue</p>

                <form onSubmit={handleLogIn}>
                    <Form.Group className="mb-3">
                        <Form.Label>Email address</Form.Label>
                        <Form.Control
                            type="email"
                            placeholder="name@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </Form.Group>

                    <Form.Group className="mb-4">
                        <Form.Label>Password</Form.Label>
                        <Form.Control
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </Form.Group>

                    <Button
                        variant="secondary"
                        type="submit"
                        disabled={loading}
                        className="w-100"
                    >
                        {loading ? "Logging in..." : "Log In"}
                    </Button>
                </form>

                {message && (
                    <div className="alert alert-info mt-3 mb-0">{message}</div>
                )}

                <hr className="auth-divider" />

                <p className="auth-footer">
                    Don't have an account?{" "}
                    <Link to="/">Sign up here</Link>
                </p>
            </div>
        </div>
    );
}
