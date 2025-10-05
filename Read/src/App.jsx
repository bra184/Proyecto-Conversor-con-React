import { useState, useEffect } from 'react';
import './App.css';
import Conversor from './conversor';
import Inicio from './Inicio';

function App() {
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [logueado, setLogueado] = useState(false);
  const [usuarioRegistro, setUsuarioRegistro] = useState('');
  const [claveRegistro, setClaveRegistro] = useState('');
  const [usuarios, setUsuarios] = useState([]);
  const [pantalla, setPantalla] = useState('inicio'); // inicio, login, home
  const [mensaje, setMensaje] = useState('');

  // ================= HANDLERS DE INPUT =================
  function cambiarUsuario(e) {
    setUsuario(e.target.value);
  }
  function cambiarClave(e) {
    setClave(e.target.value);
  }
  function cambiarUsuarioRegistro(e) {
    setUsuarioRegistro(e.target.value);
  }
  function cambiarClaveRegistro(e) {
    setClaveRegistro(e.target.value);
  }

  // ================= FUNCIONES PRINCIPALES =================

  // Ingresar
  async function ingresar() {
    if (!usuario || !clave) {
      setMensaje('⚠️ Por favor ingrese usuario y clave');
      return;
    }

    try {
      const peticion = await fetch("http://localhost:3000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usuario, clave }),
        credentials: "include"
      });

      if (peticion.ok) {
        setLogueado(true);
        setPantalla('home');
        setMensaje('✅ Sesión iniciada con éxito');
        obtenerUsuarios();
      } else {
        setMensaje('❌ Usuario o clave incorrectos');
      }
    } catch (error) {
      console.error("Error en login:", error);
      setMensaje('❌ Error en el servidor');
    }
  }

  // Registrar
  async function Registrar() {
    if (!usuarioRegistro || !claveRegistro) {
      setMensaje('⚠️ Ingresa usuario y clave para registrar');
      return;
    }

    try {
      const peticion = await fetch("http://localhost:3000/registro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usuario: usuarioRegistro, clave: claveRegistro }),
        credentials: "include"
      });

      if (peticion.ok) {
        setMensaje('✅ Usuario registrado con éxito');
        setUsuarioRegistro('');
        setClaveRegistro('');
        obtenerUsuarios();
      } else {
        setMensaje('❌ El usuario no se pudo registrar (puede que ya exista)');
      }
    } catch (error) {
      console.error("Error en registro:", error);
      setMensaje('❌ Error en el servidor');
    }
  }

  // Validar sesión al cargar
  useEffect(() => {
    async function validar() {
      try {
        const peticion = await fetch('http://localhost:3000/validar', {
          credentials: 'include',
        });
        if (peticion.ok) {
          setLogueado(true);
          setPantalla('home');
          obtenerUsuarios();
        }
      } catch (error) {
        console.error("Error validando sesión:", error);
      }
    }
    validar();
    // eslint-disable-next-line
  }, []);

  // Obtener lista de usuarios
  async function obtenerUsuarios() {
    try {
      const peticion = await fetch('http://localhost:3000/usuarios', {
        credentials: 'include',
      });

      if (peticion.ok) {
        const data = await peticion.json();
        setUsuarios(data);
      } else {
        console.error('No se pudo obtener la lista de usuarios');
      }
    } catch (error) {
      console.error("Error obteniendo usuarios:", error);
    }
  }

  // Eliminar usuario
  async function eliminarUsuarios(id) {
    try {
      const peticion = await fetch(`http://localhost:3000/usuarios/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (peticion.ok) {
        obtenerUsuarios();
      }
    } catch (error) {
      console.error("Error eliminando usuario:", error);
    }
  }

  function eliminarUsuario(id) {
    if (window.confirm('¿Estás seguro de que deseas eliminar este usuario?')) {
      eliminarUsuarios(id);
    }
  }

  // Cerrar sesión
  function cerrarSesion() {
    setLogueado(false);
    setPantalla('inicio');
    setUsuario('');
    setClave('');
    setMensaje('Sesión cerrada correctamente');
  }

  // ================= RENDERIZADO CONDICIONAL =================
  if (pantalla === 'inicio') {
    return <Inicio onIrLogin={() => setPantalla('login')} />;
  }

  if (pantalla === 'login' && !logueado) {
    return (
      <>
        <h1>INICIO DE SESIÓN</h1>
        <input
          placeholder="Digita Usuario"
          type="text"
          value={usuario}
          onChange={cambiarUsuario}
        />
        <input
          placeholder="Contraseña"
          type="password"
          value={clave}
          onChange={cambiarClave}
        />
        <button onClick={ingresar}>Ingresar</button>
        {mensaje && <p style={{ color: "black" }}>{mensaje}</p>}
      </>
    );
  }

  if (pantalla === 'home' && logueado) {
    return (
      <>
        <Conversor onInicio={cerrarSesion} />

        <h1>REGISTRAR USUARIO</h1>
        <input
          placeholder="Nuevo Usuario"
          type="text"
          value={usuarioRegistro}
          onChange={cambiarUsuarioRegistro}
        />
        <input
          placeholder="Contraseña"
          type="password"
          value={claveRegistro}
          onChange={cambiarClaveRegistro}
        />
        <button onClick={Registrar}>Registrar</button>

        <h2>Lista de Usuarios</h2>
        <table>
          <thead>
            <tr>
              <th>id</th>
              <th>Usuario</th>
              <th>Clave Registrada</th>
              <th>Opciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.length > 0 ? (
              usuarios.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.usuario}</td>
                  <td>{u.clave}</td>
                  <td>
                    <button onClick={() => eliminarUsuario(u.id)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4">No hay usuarios registrados</td>
              </tr>
            )}
          </tbody>
        </table>
        {mensaje && <p style={{ color: "black" }}>{mensaje}</p>}
      </>
    );
  }

  return null;
}

export default App;
