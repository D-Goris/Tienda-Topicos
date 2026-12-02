import 'dotenv/config';
import Server from './server.ts'; 

const{
    RUTA_BASE_API,
    PORT
} = process.env;

if(RUTA_BASE_API && PORT){
    const server = new Server(RUTA_BASE_API , Number(PORT));
    server.listen();
}
