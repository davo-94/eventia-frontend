import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import api from '../../services/api'; // Usamos tu instancia de Axios configurada

function RegistrationForm() {
    const navigate = useNavigate();
    
    const [formData, setFormData] = useState({
        rut: '',
        nombres: '',
        apellidos: '',
        fechaNacimiento: '',
        genero: '',
        ciudad: '',
        celular: '',
        email: '',
        password: ''
    });

    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevState => ({
            ...prevState,
            [name]: value
        }));
        if (errors[name]) {
            setErrors(prevErrors => ({ ...prevErrors, [name]: null }));
        }
    };

    // --- VALIDACIONES (Se mantienen igual de robustas) ---
    const validateForm = () => {
        let newErrors = {};
        let isValid = true;

        if (!formData.nombres.trim()) { newErrors.nombres = 'Obligatorio'; isValid = false; }
        if (!formData.apellidos.trim()) { newErrors.apellidos = 'Obligatorio'; isValid = false; }
        
        const rutRegex = /^\d{1,2}\.\d{3}\.\d{3}[-][0-9kK]{1}$/;
        if (!formData.rut.trim()) { newErrors.rut = 'Obligatorio'; isValid = false; }
        else if (!rutRegex.test(formData.rut.trim())) { newErrors.rut = 'Formato inválido (ej: 12.345.678-9)'; isValid = false; }

        if (!formData.fechaNacimiento) { newErrors.fechaNacimiento = 'Obligatorio'; isValid = false; }
        // (Puedes agregar aquí la lógica de +18 años si quieres mantenerla)

        if (!formData.genero) { newErrors.genero = 'Selecciona uno'; isValid = false; }
        if (!formData.ciudad.trim()) { newErrors.ciudad = 'Obligatorio'; isValid = false; }
        
        const celularRegex = /^[9]\d{8}$/;
        if (!formData.celular.trim()) { newErrors.celular = 'Obligatorio'; isValid = false; }
        else if (!celularRegex.test(formData.celular.trim())) { newErrors.celular = 'Debe empezar con 9 y tener 9 dígitos'; isValid = false; }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!formData.email.trim()) { newErrors.email = 'Obligatorio'; isValid = false; }
        else if (!emailRegex.test(formData.email.trim())) { newErrors.email = 'Email inválido'; isValid = false; }

        if (!formData.password.trim()) { newErrors.password = 'Obligatoria'; isValid = false; }
        else if (formData.password.length < 4) { newErrors.password = 'Mínimo 4 caracteres'; isValid = false; }

        setErrors(newErrors);
        return isValid;
    };

    // --- ENVÍO DE DATOS CON AXIOS ---
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (validateForm()) {
            try {
                // Usamos api.post en lugar de fetch. 
                // Axios serializa el JSON automáticamente.
                const response = await api.post('/usuarios/registro', formData);

                Swal.fire({
                    icon: 'success',
                    title: '¡Cuenta Creada!',
                    text: response.data.mensaje || 'Ahora puedes iniciar sesión.',
                    confirmButtonText: 'Ir al Login'
                }).then(() => {
                    // Redirigimos al Login para que el usuario entre con sus credenciales
                    navigate('/login');
                });

            } catch (error) {
                console.error("Error Registro:", error);
                
                // Extraemos el mensaje de error del backend si existe
                const mensajeBackend = error.response?.data?.error || 'No se pudo registrar el usuario.';
                
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: mensajeBackend
                });
            }

        } else {
            Swal.fire({
                icon: 'warning',
                title: 'Campos incompletos',
                text: 'Revisa los errores en el formulario.'
            });
        }
    };

    return (
        <div className="container mt-5 mb-5">
            <div className="row justify-content-center">
                <div className="col-lg-8 col-md-10">
                    <div className="card shadow border-0">
                        <div className="card-header bg-primary text-white text-center py-3">
                            <h3 className="mb-0">Crear Nueva Cuenta</h3>
                        </div>
                        <div className="card-body p-4">
                            <form onSubmit={handleSubmit} noValidate>
                                {/* 1. INFO PERSONAL */}
                                <h5 className="text-muted mb-3"><i className="bi bi-person-lines-fill me-2"></i>Datos Personales</h5>
                                <div className="row g-3 mb-4">
                                    <div className="col-md-6">
                                        <label className="form-label">Nombres</label>
                                        <input type="text" name="nombres" className={`form-control ${errors.nombres ? 'is-invalid' : ''}`} value={formData.nombres} onChange={handleChange} />
                                        {errors.nombres && <div className="invalid-feedback">{errors.nombres}</div>}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Apellidos</label>
                                        <input type="text" name="apellidos" className={`form-control ${errors.apellidos ? 'is-invalid' : ''}`} value={formData.apellidos} onChange={handleChange} />
                                        {errors.apellidos && <div className="invalid-feedback">{errors.apellidos}</div>}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">RUT</label>
                                        <input type="text" name="rut" placeholder="12.345.678-9" className={`form-control ${errors.rut ? 'is-invalid' : ''}`} value={formData.rut} onChange={handleChange} />
                                        {errors.rut && <div className="invalid-feedback">{errors.rut}</div>}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Fecha Nacimiento</label>
                                        <input type="date" name="fechaNacimiento" className={`form-control ${errors.fechaNacimiento ? 'is-invalid' : ''}`} value={formData.fechaNacimiento} onChange={handleChange} />
                                        {errors.fechaNacimiento && <div className="invalid-feedback">{errors.fechaNacimiento}</div>}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Género</label>
                                        <select name="genero" className={`form-select ${errors.genero ? 'is-invalid' : ''}`} value={formData.genero} onChange={handleChange}>
                                            <option value="">Seleccionar...</option>
                                            <option value="femenino">Femenino</option>
                                            <option value="masculino">Masculino</option>
                                            <option value="otro">Otro</option>
                                        </select>
                                        {errors.genero && <div className="invalid-feedback">{errors.genero}</div>}
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label">Ciudad</label>
                                        <input type="text" name="ciudad" className={`form-control ${errors.ciudad ? 'is-invalid' : ''}`} value={formData.ciudad} onChange={handleChange} />
                                        {errors.ciudad && <div className="invalid-feedback">{errors.ciudad}</div>}
                                    </div>
                                </div>

                                {/* 2. CONTACTO Y SEGURIDAD */}
                                <h5 className="text-muted mb-3"><i className="bi bi-shield-lock me-2"></i>Cuenta y Seguridad</h5>
                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label className="form-label">Celular (+56)</label>
                                        <input type="tel" name="celular" placeholder="9 1234 5678" className={`form-control ${errors.celular ? 'is-invalid' : ''}`} value={formData.celular} onChange={handleChange} />
                                        {errors.celular && <div className="invalid-feedback">{errors.celular}</div>}
                                    </div>
                                    <div className="col-md-12"> {/* Email ocupa ancho completo */}
                                        <label className="form-label">Correo Electrónico</label>
                                        <input type="email" name="email" className={`form-control ${errors.email ? 'is-invalid' : ''}`} value={formData.email} onChange={handleChange} />
                                        {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                                    </div>
                                    <div className="col-md-12">
                                        <label className="form-label">Contraseña</label>
                                        <input type="password" name="password" className={`form-control ${errors.password ? 'is-invalid' : ''}`} value={formData.password} onChange={handleChange} />
                                        {errors.password && <div className="invalid-feedback">{errors.password}</div>}
                                    </div>
                                </div>

                                <div className="d-grid mt-5">
                                    <button type="submit" className="btn btn-primary btn-lg">Registrarme</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default RegistrationForm;