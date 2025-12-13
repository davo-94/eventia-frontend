import React, { useState, useContext, useEffect } from 'react';
import Swal from 'sweetalert2';
import api from '../../services/api'; 
import { AuthContext } from '../../context/AuthContext'; 
import { Navigate } from 'react-router-dom';

const UserProfile = () => {
    const { user, token, role, login } = useContext(AuthContext);

    if (!user) {
        return <Navigate to="/login" />;
    }
    
    // Objeto inicial con los datos básicos del contexto
    const initialUserInfo = {
        id: user?.id, 
        email: user?.email || 'N/A',
        nombres: user?.nombres || '',
        apellidos: user?.apellidos || '',
        rut: user?.rut || '',
        celular: user?.celular || '',
        ciudad: user?.ciudad || '',
    };
    
    const [userInfo, setUserInfo] = useState(initialUserInfo);
    const [loadingData, setLoadingData] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({});

    // 🚨 EFECTO CLAVE: Traer datos completos del Backend
   useEffect(() => {
    const fetchFullProfile = async () => {
        if (!userInfo.id) {
            setLoadingData(false);
            return; 
        }
        try {
            const response = await api.get(`/usuarios/${userInfo.id}`); 
            const fullData = response.data; // ESTA ES TU RESPUESTA COMPLETA

            // Mapeamos los campos del Backend (usando 'fullData') a nuestro estado
            const updatedInfo = {
                // Usamos los campos tal como vienen del Backend
                id: fullData.id,
                email: fullData.email,
                nombres: fullData.nombres || '', // "Pedro"
                apellidos: fullData.apellidos || '', // "Hacker"
                rut: fullData.rut || 'N/A', // "55.555.555-5"
                fechaNacimiento: fullData.fechaNacimiento || '', 
                genero: fullData.genero || '',
                ciudad: fullData.ciudad || '',
                celular: fullData.celular || '',
            };

            setUserInfo(updatedInfo); // <--- Esto actualiza la vista
            setFormData(updatedInfo); // Inicializamos el formulario de edición
            
            // Actualizamos el Contexto para que el nombre se vea en el Navigation
            login(updatedInfo, token, role); 

        } catch (error) {
            console.error("Error al obtener perfil completo.", error.response || error);
            Swal.fire('Error', 'No se pudieron cargar los datos completos del perfil. Es posible que el token haya expirado.', 'error');
        } finally {
            setLoadingData(false);
        }
    };

    fetchFullProfile();
}, [userInfo.id, token, role, login]); // Solo se ejecuta al montar y si tenemos un ID

    // Sincronizar form data con userInfo al cambiar el modo edición
    useEffect(() => {
        setFormData(userInfo);
    }, [isEditing, userInfo]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };
    
    // --- LÓGICA DE ACTUALIZACIÓN (PUT) ---
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const userId = userInfo.id; 
            
            // Enviamos solo los campos que se pueden editar
            const dataToUpdate = {
                nombres: formData.nombres,
                apellidos: formData.apellidos,
                celular: formData.celular,
                ciudad: formData.ciudad,
            };

            const response = await api.put(`/usuarios/${userId}`, dataToUpdate);
            const updatedUser = response.data;

            // 4. Actualizar el estado global con los datos nuevos
            // Hacemos un merge de los datos que no se editan (rut, email, id) con los actualizados
            const mergedUser = {...userInfo, ...updatedUser};

            login(mergedUser, token, role); 
            setUserInfo(mergedUser); // Actualizar la vista local

            Swal.fire({
                icon: 'success',
                title: '¡Perfil Actualizado!',
                text: 'Tu información ha sido modificada con éxito.',
                timer: 2000,
                showConfirmButton: false
            });
            setIsEditing(false);

        } catch (error) {
            console.error("Error al actualizar perfil:", error.response || error);
            const errorMessage = error.response?.data?.error || "Error de conexión al guardar los datos.";
            Swal.fire({
                icon: 'error',
                title: 'Error al actualizar',
                text: errorMessage
            });
        }
    };

    // --- Componentes Auxiliares ---
    const ProfileDetail = ({ icon, label, value, border = true }) => (
        <div className={`d-flex align-items-center mb-3 ${border ? 'pb-3 border-bottom' : ''}`}>
            <i className={`bi bi-${icon} text-primary me-3`} style={{ fontSize: '1.5rem' }}></i>
            <div>
                <small className="text-muted d-block">{label}</small>
                <strong className="fs-5">{value}</strong>
            </div>
        </div>
    );
    
    const EditField = ({ label, name, value, onChange, icon, type = "text", required = false }) => (
        <div className="mb-4">
            <label htmlFor={name} className="form-label">
                <i className={`bi bi-${icon} me-2`}></i>{label}
            </label>
            <input
                type={type}
                className="form-control form-control-lg"
                id={name}
                name={name}
                value={value}
                onChange={onChange}
                required={required}
            />
        </div>
    );
    // --------------------------------------------------------

    if (loadingData) {
        return <div className="text-center mt-5"><h2 className="text-primary">Cargando datos del perfil...</h2></div>;
    }


    return (
        <div className="container py-5">
            {/* ... (El resto del JSX se mantiene igual) ... */}
            <div className="row justify-content-center">
                <div className="col-md-8 col-lg-6">
                    <div className="card shadow-lg border-0">
                        <div className="card-header bg-primary text-white text-center py-4">
                            <div className="mb-3">
                                <i className="bi bi-person-circle" style={{ fontSize: '4rem' }}></i>
                            </div>
                            <h2 className="mb-0">Mi Perfil</h2>
                        </div>
                        
                        <div className="card-body p-4">
                            {!isEditing ? (
                                <div className="profile-info">
                                    <div className="mb-4">
                                        
                                        <ProfileDetail icon="person-fill" label="Nombres" value={userInfo.nombres || 'N/A'} />
                                        <ProfileDetail icon="person-fill" label="Apellidos" value={userInfo.apellidos || 'N/A'} />
                                        <ProfileDetail icon="hash" label="RUT" value={userInfo.rut || 'N/A'} />
                                        <ProfileDetail icon="envelope-fill" label="Email" value={userInfo.email || 'N/A'} />
                                        <ProfileDetail icon="telephone-fill" label="Celular" value={userInfo.celular || 'N/A'} />
                                        <ProfileDetail icon="geo-alt-fill" label="Ciudad" value={userInfo.ciudad || 'N/A'} border={false} />

                                    </div>
                                    
                                    <div className="d-grid gap-2">
                                        <button 
                                            onClick={() => setIsEditing(true)}
                                            className="btn btn-primary btn-lg"
                                        >
                                            <i className="bi bi-pencil-fill me-2"></i>
                                            Editar Perfil
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} className="profile-form">
                                    <EditField label="Nombres" name="nombres" value={formData.nombres} onChange={handleChange} icon="person-vcard" required={true} />
                                    <EditField label="Apellidos" name="apellidos" value={formData.apellidos} onChange={handleChange} icon="person-vcard-fill" required={true} />
                                    <EditField label="Celular" name="celular" value={formData.celular} onChange={handleChange} icon="telephone-fill" />
                                    <EditField label="Ciudad" name="ciudad" value={formData.ciudad} onChange={handleChange} icon="geo-alt-fill" />
                                    
                                    <div className="d-grid gap-2 mt-5">
                                        <button type="submit" className="btn btn-success btn-lg">
                                            <i className="bi bi-check-circle-fill me-2"></i>
                                            Guardar Cambios
                                        </button>
                                        <button 
                                            type="button" 
                                            onClick={() => setIsEditing(false)}
                                            className="btn btn-outline-secondary btn-lg"
                                        >
                                            <i className="bi bi-x-circle-fill me-2"></i>
                                            Cancelar
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>

                        <div className="card-footer bg-light text-center py-3">
                            <small className="text-muted">
                                <i className="bi bi-shield-check me-2"></i>
                                Tu ID de Usuario: {userInfo.id} | Rol: {role}
                            </small>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserProfile;