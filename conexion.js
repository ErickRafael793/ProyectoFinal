var sequelize = require('sequelize')
var citaModelo = require('./models/cita')
var usuarioModelo = require('./models/usuario')

const conexion = new sequelize('Barberia','32KBWhKatjmZBJF.root','xjrrxl1YuQBE9tqp',{
    host: 'gateway01.us-east-1.prod.aws.tidbcloud.com',
    port:'4000',
    dialect: 'mysql',
    dialectOptions: {
        ssl:{
            minVersion: "TLSv1.2",
            rejectUnauthorized: true
        }
    }
});

const cita = citaModelo(conexion);
const usuario = usuarioModelo(conexion);

conexion.sync({force:false})
.then(()=>{
    console.log('Conectado correctamente a la BD')
})
.catch((e)=>{
    console.log('Error de conexion:' + e)
})

module.exports = {
    cita,
    usuario
}
