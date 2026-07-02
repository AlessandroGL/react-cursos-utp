// Archivo: cursos-app/src/App.jsx
// Componente principal: muestra la lista de cursos desde el backend Spring Boot
 
import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'

// URL base de la API Spring Boot
// IMPORTANTE: el backend debe estar corriendo en localhost:8080
const API_URL = 'https://orange-space-spoon-7vggwpx95xxr3pwrg-8080.app.github.dev'
 
function App() {
  // Estado para guardar la lista de cursos que llega del backend
  const [cursos, setCursos] = useState([])
 
  // Estado para guardar un curso individual buscado por ID
  const [cursoBuscado, setCursoBuscado] = useState(null)
 
  // Estado para el ID que escribe el usuario en el campo de busqueda
  const [idBuscar, setIdBuscar] = useState('')
 
  // Estado para mostrar mensajes de error al usuario
  const [error, setError] = useState('')
 
  // Estado para mostrar un indicador de carga mientras Axios trabaja
  const [cargando, setCargando] = useState(true)
 
  // useEffect con [] vacio: se ejecuta una sola vez cuando el componente
  // se monta en pantalla. Ideal para llamadas iniciales a la API.
  useEffect(() => {
    cargarCursos()
  }, [])
 
  // Funcion para cargar todos los cursos desde GET /api/cursos
  const cargarCursos = () => {
    setCargando(true)
    setError('')
 
    axios.get(`${API_URL}/cursos`)
      .then(response => {
        // response.data contiene el array JSON convertido a objeto JavaScript
        setCursos(response.data)
        setCargando(false)
      })
      .catch(err => {
        // Si Spring Boot no esta corriendo, Axios entra aqui
        setError('No se pudo conectar con el backend. Verifica que Spring Boot este corriendo en el puerto 8080.')
        setCargando(false)
      })
  }

  // Funcion para filtrar cursos por su estado (activo/inactivo)
  const filtrarCursos = (activo) => {
    setCargando(true)
    setError('')

    axios.get(`${API_URL}/cursos?activo=${activo}`)
      .then(response => {
        setCursos(response.data)
        setCargando(false)
      })
      .catch(err => {
        setError('No se pudo conectar con el backend.')
        setCargando(false)
      })
  }
 
  // Funcion para buscar un curso por ID desde GET /api/cursos/{id}
  const buscarPorId = () => {
    if (!idBuscar) return  // No buscar si el campo esta vacio
 
    setCursoBuscado(null)
    setError('')
 
    axios.get(`${API_URL}/cursos/${idBuscar}`)
      .then(response => {
        // Si el curso existe, Spring Boot retorna 200 y Axios llega aqui
        setCursoBuscado(response.data)
      })
      .catch(err => {
        // Si el ID no existe, Spring Boot retorna 404
        // Axios detecta el 404 como error y entra al .catch()
        if (err.response && err.response.status === 404) {
          setError(`No se encontro ningun curso con ID ${idBuscar} (error 404)`)
        } else {
          setError('Error de conexion con el servidor')
        }
      })
  }
 
  return (
    <div className='contenedor'>
      <h1>Cursos UTP 2026-I</h1>
      <p className='subtitulo'>Backend: Spring Boot | Frontend: React + Axios</p>
 
      {/* Seccion 1: Lista completa de cursos */}
      <section>
        <h2>Lista de cursos</h2>
        <button onClick={cargarCursos}>Recargar cursos</button>
 
        {/* Mostrar indicador de carga */}
        {cargando && <p>Cargando cursos...</p>}
 
        {/* Mostrar mensaje de error si existe */}
        {error && <p className='error'>{error}</p>}
 
        {/* Mostrar la lista usando .map() cuando hay cursos */}
        {!cargando && cursos.length > 0 && (
          <ul>
            {cursos.map(curso => (
              // key es obligatorio en .map() para que React identifique cada elemento
              <li key={curso.id} className={curso.activo ? 'activo' : 'inactivo'}>
                <strong>ID {curso.id}:</strong> {curso.nomcurso}
                <span className='badge'>{curso.activo ? 'Activo' : 'Inactivo'}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Botones de filtro - AGREGAR ESTO */}
        <div className='filtros'>
          <button onClick={() => filtrarCursos(true)}>Solo activos</button>
          <button onClick={() => filtrarCursos(false)}>Solo inactivos</button>
          <button onClick={cargarCursos}>Ver todos</button>
        </div>
      </section>
 
      {/* Seccion 2: Buscar curso por ID */}
      <section>
        <h2>Buscar curso por ID</h2>
        <div className='buscador'>
          <input
            type='number'
            placeholder='Ingresa el ID del curso'
            value={idBuscar}
            onChange={e => setIdBuscar(e.target.value)}
          />
          <button onClick={buscarPorId}>Buscar</button>
        </div>
 
        {/* Mostrar el curso encontrado */}
        {cursoBuscado && (
          <div className='curso-detalle'>
            <p><strong>ID:</strong> {cursoBuscado.id}</p>
            <p><strong>Nombre:</strong> {cursoBuscado.nomcurso}</p>
            <p><strong>Estado:</strong> {cursoBuscado.activo ? 'Activo' : 'Inactivo'}</p>
          </div>
        )}
      </section>
    </div>
  )
}
 
export default App