var router = require('express').Router()
var { cita, usuario } = require('../conexion')


const duracionesServicios = {
    'Corte': 30,
    'Arreglo de barba': 20,
    'Corte y barba': 60
}

const preciosServicios = {
    'Corte': 100,
    'Arreglo de barba': 50,
    'Corte y barba': 150
}

function convertirHoraAMinutos(hora) {
    const [horas, minutos] = hora.split(':').map(Number)
    return (horas * 60) + minutos
}

async function validarDisponibilidad(fecha, hora, servicio, idExcluir = null) {

    const duracionNueva = duracionesServicios[servicio]

    if (!duracionNueva) {
        return 'El servicio seleccionado no es válido.'
    }

    const inicioNuevo = convertirHoraAMinutos(hora)
    const finNuevo = inicioNuevo + duracionNueva

    if (finNuevo > 1440) {
        return 'La cita no puede terminar después de la medianoche.'
    }

    const citasDelDia = await cita.findAll({
        where: { fecha: fecha }
    })

    for (const citaExistente of citasDelDia) {

        if (String(citaExistente.idcita) === String(idExcluir)) {
            continue
        }

        if (citaExistente.estado === 'Cancelada') {
            continue
        }

        const duracionExistente = duracionesServicios[citaExistente.servicio]

        if (!duracionExistente) {
            return 'Existe una cita con un servicio no reconocido. Revisa sus datos antes de continuar.'
        }

        const inicioExistente = convertirHoraAMinutos(citaExistente.hora)
        const finExistente = inicioExistente + duracionExistente

        if (inicioNuevo < finExistente && finNuevo > inicioExistente) {
            return 'El horario seleccionado ya está ocupado. Elige otro horario.'
        }
    }

    return null
}

// ruta raiz
router.get('/', (req, res) => {
    res.render('pages/index')
})

// Mostrar registro
router.get('/registro', (req, res) => {
    res.render('pages/registro')
})

// Registrar cliente
router.post('/registro', async (req, res) => {

    try {

        const {
            nombre,
            telefono,
            usuario: nombreUsuario,
            contrasena,
            confirmarContrasena
        } = req.body

        if (contrasena !== confirmarContrasena) {
            return res.send('Las contraseñas no coinciden.')
        }

        const existente = await usuario.findOne({
            where: { usuario: nombreUsuario }
        })

        if (existente) {
            return res.send('El nombre de usuario ya está registrado.')
        }

        await usuario.create({
            nombre: nombre,
            telefono: telefono,
            usuario: nombreUsuario,
            contrasena: contrasena,
            rol: 'cliente'
        })

        res.redirect('/')

    } catch (e) {

        console.log(e)
        res.send('Error al registrar el usuario.')

    }
})

// Iniciar sesion
router.post('/iniciarSesion', async (req, res) => {

    try {

        const { usuario: nombreUsuario, contrasena } = req.body

        const cuenta = await usuario.findOne({
            where: { usuario: nombreUsuario }
        })

        if (!cuenta || cuenta.contrasena !== contrasena) {
            return res.render('pages/index', {
                error: 'Usuario o contraseña incorrectos.'
            })
        }

        if (cuenta.rol === 'cliente') {
            return res.redirect('/insertarCita')
        }

        if (cuenta.rol === 'barbero') {
            return res.redirect('/listaCitas')
        }

        res.render('pages/index', {
            error: 'Tipo de usuario no válido.'
        })

    } catch (e) {

        console.log(e)

        res.render('pages/index', {
            error: 'Ocurrió un problema al iniciar sesión. Inténtalo nuevamente.'
        })

    }
})

// ruta para abrir la pagina de insertar cita (Cliente)
router.get('/insertarCita', (req, res) => {
    res.render('pages/insertarCita')
})

// ruta para insertar una cita nueva (directo, sin validar horario ni barbero)
router.post('/guardarCita', async (req, res) => {

    try {
        const { fecha, hora, servicio } = req.body

        const error = await validarDisponibilidad(fecha, hora, servicio)
        const precio = preciosServicios[servicio]

        if (error) {
    return res.render('pages/insertarCita', {
        error: error,
        datos: req.body
    })
}

       const datosCita = {
        ...req.body,
        precio: preciosServicios[req.body.servicio]
    }

await cita.create(datosCita)

        console.log('Se inserto correctamente la cita')
        res.redirect('/insertarCita')

    } catch (e) {
        console.log('Error al insertar: ' + e)
        res.send('Error al insertar la cita.')
    }
})

// ruta de peticion para obtener todas las citas (Barbero)
router.get('/listaCitas', (req, res) => {
    cita.findAll()
        .then((data) => {
            res.render('pages/listaCitas', { cita: data })
        })
        .catch((e) => {
            console.log('Error en la consulta: ' + e)
        })
})

// ruta para buscar una cita por su ID
router.get('/buscarCita/:idcita', (req, res) => {
    cita.findAll({
        where: {
            idcita: req.params.idcita
        }
    })
        .then((data) => {
            res.render('pages/modificarCita', { cita: data })
        })
        .catch((e) => {
            console.log('Error en la consulta: ' + e)
        })
})

// ruta para modificar una cita (sin barbero)

router.post('/modificarCita', async (req, res) => {

    try {
        const idcita = req.body.idcita

        const citaModificada = {
            nombreCliente: req.body.nombreCliente,
            telefono: req.body.telefono,
            servicio: req.body.servicio,
            fecha: req.body.fecha,
            hora: req.body.hora,
            precio: preciosServicios[req.body.servicio],
            estado: req.body.estado
        }

        // Solo validar disponibilidad si la cita no está cancelada
        if (citaModificada.estado !== 'Cancelada') {

            const error = await validarDisponibilidad(
                citaModificada.fecha,
                citaModificada.hora,
                citaModificada.servicio,
                idcita
            )

            if (error) {
                return res.send(error)
            }
        }

        await cita.update(citaModificada, {
            where: { idcita: idcita }
        })

        res.redirect('/listaCitas')

    } catch (e) {
        console.log('Error al modificar: ' + e)
        res.send('Error al modificar la cita.')
    }
})


// ruta para cambiar solo el estado desde la tabla
router.post('/cambiarEstado', (req, res) => {
    var idcita = req.body.idcita
    const estadoModificado = {
        estado: req.body.estado
    }

    cita.update(estadoModificado, {
        where: {
            idcita: idcita
        }
    })
        .then(() => {
            console.log('Estado actualizado correctamente')
            res.redirect('/listaCitas')
        })
        .catch((e) => {
            console.log('Error al actualizar estado: ' + e)
        })
})

// Ruta para eliminar una cita
router.get('/eliminarCita/:idcita', (req, res) => {
    cita.destroy({
        where: {
            idcita: req.params.idcita
        }
    })
        .then(() => {
            console.log('Cita eliminada correctamente')
            res.redirect('/listaCitas')
        })
        .catch((e) => {
            console.log('Error al eliminar la cita: ' + e)
        })
})

module.exports = router;