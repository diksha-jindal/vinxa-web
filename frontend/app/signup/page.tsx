"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleSignup = async () => {
    const res = await fetch("http://localhost:5001/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (data.token) {
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user)); // <-- ye line add ki hai
      alert("Signup successful!");
      router.push("/dashboard");
    } else {
      alert(data.message || "Signup failed");
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: "100px auto", display: "flex", flexDirection: "column", gap: 12 }}>
      <h1>Signup - Vinxa</h1>
      <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} style={{ padding: 10 }} />
      <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: 10 }} />
      <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ padding: 10 }} />
      <button onClick={handleSignup} style={{ padding: 10, background: "black", color: "white" }}>
        Signup
      </button>
    </div>
  );
}