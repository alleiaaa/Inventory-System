import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import { supabase } from "./supabaseClient";

export default function SignUp() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const navigate = useNavigate();

    const handleSignUp = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
            });

            if (error) {
                setMessage(error.message);
            } else {
                setMessage("Sign up successful! Please check your email to confirm your account.");
            }

            setTimeout(() => {
                navigate("/login");
            }, 2000);

        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-wrapper">
            <div className="auth-card">
                <h2>Create an account</h2>
                <p className="auth-subtitle">Sign up to get started with the system</p>

                <form onSubmit={handleSignUp}>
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
                            placeholder="Create a password"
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
                        {loading ? "Signing up..." : "Sign Up"}
                    </Button>
                </form>

                {message && (
                    <div className="alert alert-info mt-3 mb-0">{message}</div>
                )}

                <hr className="auth-divider" />

                <p className="auth-footer">
                    Already have an account?{" "}
                    <Link to="/Login">Log in</Link>
                </p>
            </div>
        </div>
    );
}
