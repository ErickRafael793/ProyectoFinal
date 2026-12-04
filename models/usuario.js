
var sequelize = require('sequelize')

module.exports = (conexion) => {

    const usuario = conexion.define('usuario', {
        idusuario: {
            type: sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        nombre: {
            type: sequelize.STRING,
            allowNull: false
        },
        telefono: {
            type: sequelize.STRING
        },
        usuario: {
            type: sequelize.STRING,
            allowNull: false,
            unique: true
        },
        contrasena: {
            type: sequelize.STRING,
            allowNull: false
        },
        rol: {
            type: sequelize.STRING,
            allowNull: false
        }
    }, {
        tableName: 'usuarios',
        timestamps: false
    })

    return usuario
}
