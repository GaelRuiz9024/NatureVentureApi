import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import bodyParser from 'body-parser'; // Aquí cambias require por import
import multer from 'multer';



import estructuras from './routes/estructuras.js';
import mejoras from './routes/mejoras.js';
import login from './routes/auth.js';
import estadisticas from './routes/estadistica.js';
import cultivos from './routes/cultivos.js'
import tutoriales from './routes/tutoriales.js'
import user from './routes/user.js'
import coins from './routes/coins.js'




const app = express();
const PORT = process.env.PORT||3000;

app.use(express.json());

app.use(cors());
app.use(bodyParser.json());
app.use(multer().any()); // Corregido el uso de multer


dotenv.config();
app.use('/mejoras', mejoras);
app.use('/user', user);
app.use('/', login);
app.use('/estructuras', estructuras);
app.use('/estadisticas', estadisticas);
app.use('/cultivos', cultivos);
app.use('/tutoriales', tutoriales);
app.use('/', coins);




app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Error interno del servidor' });
  });
  
  // Iniciar servidor
  app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en el puerto ${PORT}`);
  });
  