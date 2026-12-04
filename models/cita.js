var sequelize = require('sequelize')

module.exports = (conexion) => {
    const cita = conexion.define('cita', {
        idcita: {
            type: sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        nombreCliente: {
            type: sequelize.STRING
        },
        telefono: {
            type: sequelize.STRING
        },
        servicio: {
            type: sequelize.STRING
        },
        fecha: {
            type: sequelize.DATEONLY
        },
        hora: {
            type: sequelize.TIME
        },
        precio: {
            type: sequelize.DECIMAL(10, 2)
        },
        estado: {
            type: sequelize.STRING,
            defaultValue: 'Pendiente'
        }
    }, {
        tableName: 'citas',
        timestamps: false
    });

    return cita;
}