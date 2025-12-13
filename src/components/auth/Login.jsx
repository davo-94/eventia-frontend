import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

// IMPORTACIONES CLAVE CORREGIDAS
import api from '../../services/api'; // ✅ Correcto
import { AuthContext } from '../../context/AuthContext'; // ✅ AHORA SÍ FUNCIONARÁ

const Login = () => {
    // 1. Consumimos el Contexto para usar la función login global
    const { login } = useContext(AuthContext);

    const [formData, setFormData] = useState({ rut: '', email: '', password: '' });
    const [errors, setErrors] = useState({});
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: null }));
        }
    };

    const validateForm = () => {
        let newErrors = {};

        // Validación de Email
        if (!formData.email.trim()) {
            newErrors.email = 'El email es obligatorio';
        } else if (!/\S+@\S+\.\S+/.test(formData.email.trim())) {
            newErrors.email = 'Formato de email inválido';
        }

        // Validación de Password
        if (!formData.password.trim()) {
            newErrors.password = 'La contraseña es obligatoria.';
        } else if (formData.password.length < 4) {
            newErrors.password = 'La contraseña debe tener al menos 4 caracteres.';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (validateForm()) {
            try {
                const response = await api.post('/usuarios/login', {
                    email: formData.email,
                    password: formData.password
                });

                const data = response.data; // { usuario_id: 64, rol: 'CLIENTE', email: '...', token: '...' }

                // 1. CREAMOS EL OBJETO USUARIO COMPLETO QUE EL CONTEXTO ESPERA
                const userInfo = {
                    id: data.usuario_id,
                    email: data.email,
                    // Como el Backend no devuelve el nombre, lo dejamos vacío por ahora. 
                    // Lo llenaremos si implementas una ruta GET para el perfil más tarde.
                    nombres: data.email.split('@')[0], // Usamos la primera parte del email para el saludo
                    apellidos: '',
                    rut: '',
                    // Agrega cualquier otro campo que tu Backend devuelva y necesites:
                    // ciudad: data.ciudad 
                };

                // 2. Guardamos la sesión en el Contexto Global
                login(userInfo, data.token, data.rol);

                // 3. Notificación de Éxito
                const nombreSaludo = userInfo.nombres || 'Usuario';

                Swal.fire({
                    icon: "success",
                    title: "¡Bienvenido!",
                    text: `Hola de nuevo, ${nombreSaludo}`,
                    timer: 2000,
                    showConfirmButton: false
                });

                // 4. Redirigir al Home
                navigate('/');

            } catch (error) {
                console.error("Error Login:", error);

                const mensajeError = error.response?.data?.error || "Error al conectar con el servidor";

                Swal.fire({
                    icon: "error",
                    title: "Acceso Denegado",
                    text: mensajeError
                });
            }
        } else {
            Swal.fire({
                icon: 'warning',
                title: 'Atención',
                text: 'Por favor completa los campos correctamente.'
            });
        }
    };

    return (
        <div className="container mt-5 mb-5">
            <div className="row justify-content-center">
                <div className="col-md-6">
                    <div className="card shadow p-4">
                        <h2 className="text-center mb-4 text-primary">Iniciar Sesión</h2>
                        <form onSubmit={handleSubmit} noValidate>

                            <div className="mb-3">
                                <label htmlFor="email" className="form-label">Correo Electrónico</label>
                                <input
                                    type="email"
                                    className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                                    id="email"
                                    name="email"
                                    placeholder="ejemplo@correo.com"
                                    value={formData.email}
                                    onChange={handleChange}
                                />
                                {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                            </div>

                            <div className="mb-3">
                                <label htmlFor="password" className="form-label">Contraseña</label>
                                <input
                                    type="password"
                                    className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                                    id="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                />
                                {errors.password && <div className="invalid-feedback">{errors.password}</div>}
                            </div>

                            <div className="d-grid gap-2 mt-4">
                                <button type="submit" className="btn btn-primary btn-lg">Ingresar</button>
                                <Link to="/registro" className="btn btn-outline-secondary">
                                    ¿No tienes cuenta? Regístrate aquí
                                </Link>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;