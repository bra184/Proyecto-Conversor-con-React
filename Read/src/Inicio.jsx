// Inicio.jsx
import React from "react";
import "./App.css";

function Inicio({ onIrLogin }) {
  return (
    <div className="container">
      <div className="left-panel">
        <div className="logo"></div>
        <div className="illustration">[]</div>
      </div>
      <div className="right-panel">
        <h2>Bienvenido a la App</h2>
        <p style={{ color: "black" }}>
  Haz clic para iniciar sesión y acceder al conversor.
</p>
        <button className="btn" onClick={onIrLogin}>
          Iniciar sesión
        </button>
      </div>
    </div>
  );
}

export default Inicio;
