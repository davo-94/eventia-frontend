import React, { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
// IMPORTACIÓN CLAVE: Accedemos al estado global
import { AuthContext } from '../../context/AuthContext'; 

// Ya no necesitamos recibir isLoggedIn por props, lo obtenemos del Contexto
const Navigation = ({ cartItemCount }) => {
    // 1. OBTENEMOS EL ESTADO DE AUTENTICACIÓN GLOBAL
    const { user, role, logout } = useContext(AuthContext);
    const location = useLocation();

    // Variable booleana para mostrar opciones
    const isLoggedIn = !!user;
    const isOwner = role === 'ADMIN'; // Suponiendo que el rol de administrador es 'ADMIN'

    // Función para manejar el cierre de sesión
    const handleLogout = () => {
        logout(); // Llama a la función global de AuthContext para borrar token y redirigir
    };

    return (
        <nav className="navbar navbar-expand-lg navbar-dark bg-primary sticky-top"> {/* Cambié a bg-primary para que combine con Lux */}
            <div className="container">
                <Link className="navbar-brand" to="/">EVENTIA <i className="bi bi-ticket-perforated"></i></Link>
                <button
                    className="navbar-toggler"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#navbarNav"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>
                <div className="collapse navbar-collapse" id="navbarNav">
                    
                    {/* --- LINKS IZQUIERDA/CENTRO --- */}
                    <ul className="navbar-nav me-auto">
                        <li className="nav-item">
                            <Link
                                className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
                                to="/">
                                Inicio <i className="bi bi-house"></i>
                            </Link>
                        </li>
                        <li className="nav-item">
                            <Link
                                className={`nav-link ${location.pathname === '/eventos' ? 'active' : ''}`}
                                to="/eventos">
                                Eventos <i className="bi bi-calendar-event"></i>
                            </Link>
                        </li>
                        
                        {/* 2. OPCIÓN SÓLO PARA ADMINISTRADORES */}
                        {isOwner && (
                            <li className="nav-item">
                                <Link 
                                    className={`nav-link bg-warning text-dark ${location.pathname === '/admin/crear' ? 'active' : ''}`}
                                    to="/admin/crear">
                                    Crear Evento <i className="bi bi-plus-circle-fill"></i>
                                </Link>
                            </li>
                        )}
                    </ul>
                    
                    {/* --- LINKS DERECHA (LOGIN/CARRITO) --- */}
                    <ul className="navbar-nav ms-auto">
                        
                        {/* 3. VISTA: NO LOGUEADO */}
                        {!isLoggedIn && (
                            <>
                                <li className="nav-item">
                                    <Link className={`nav-link ${location.pathname === '/login' ? 'active' : ''}`}
                                        to="/login">Iniciar sesión <i className="bi bi-box-arrow-in-right"></i></Link>
                                </li>
                                <li className="nav-item">
                                    <Link className={`nav-link ${location.pathname === '/registro' ? 'active' : ''}`}
                                        to="/registro">Registro <i className="bi bi-person-plus"></i></Link>
                                </li>
                            </>
                        )}
                        
                        {/* 4. VISTA: LOGUEADO */}
                        {isLoggedIn && (
                            <li className="nav-item dropdown">
                                <a className="nav-link dropdown-toggle" href="#" id="navbarDropdown" role="button" data-bs-toggle="dropdown">
                                    Hola, {user.nombres || 'Usuario'} <i className="bi bi-person-circle"></i>
                                </a>
                                <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="navbarDropdown">
                                    <li><Link className="dropdown-item" to="/perfil"><i className="bi bi-person-badge"></i> Mi Perfil</Link></li>
                                    <li><Link className="dropdown-item" to="/mis-compras"><i className="bi bi-receipt"></i> Mis Compras</Link></li>
                                    <li><hr className="dropdown-divider" /></li>
                                    <li>
                                        <button className="dropdown-item text-danger" onClick={handleLogout}>
                                            <i className="bi bi-box-arrow-right"></i> Cerrar Sesión
                                        </button>
                                    </li>
                                </ul>
                            </li>
                        )}
                        
                        {/* 5. CARRITO (Visible siempre) */}
                        <li className="nav-item">
                            <Link className={`nav-link ${location.pathname === '/carrito' ? 'active' : ''}`} to="/carrito">
                                Carrito <i className="bi bi-cart"></i>
                                {cartItemCount > 0 && (
                                    <span className="badge bg-danger ms-1">{cartItemCount}</span>
                                )}
                            </Link>
                        </li>

                    </ul>
                </div>
            </div>
        </nav>
    );
};

export default Navigation;