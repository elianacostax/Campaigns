const { connectDB } = require('./config/database');
const app = require('./server');

// Conectar a la base de datos y iniciar servidor
const startServer = async () => {
  try {
    await connectDB();
    console.log('Aplicación iniciada correctamente');
  } catch (error) {
    console.error('Error iniciando la aplicación:', error);
    process.exit(1);
  }
};

startServer();
