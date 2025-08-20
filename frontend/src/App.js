import { useEffect, useState } from "react";
import axios from "axios";

function App() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    axios.get("http://localhost:5000/") // ton backend Node
      .then((res) => setMessage(res.data))
      .catch((err) => console.error("Erreur Axios :", err));
  }, []);

  return (
    <div style={{ padding: "2rem", fontFamily: "Arial" }}>
      <h1>Message du backend :</h1>
      <p>{message || "Chargement..."}</p>
    </div>
  );
}

export default App;

