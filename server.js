var express = require('express')
var citaRoutes = require('./routes/cita-routes')

var app = express()

// motor de vistas
app.set('view engine','ejs')
app.use(express.urlencoded({extended:true}))
app.use(express.static('public'))

app.use('/',citaRoutes)

var port = process.env.PORT || process.env.port || 3000
app.listen(port, ()=>{
    console.log('Servidor corriendo en el puerto ' + port)
})
