/**
 * Punto de entrada de la API.
 * Crea la aplicación Nest, aplica validación, CORS, Swagger y deja el servidor escuchando.
 */
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory, Reflector } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { json, urlencoded } from 'express';
import { AppModule } from './app.module.js';
import { HttpExceptionFilter } from './filters/http.exception.filter.js';
import { ResponseFormatInterceptor } from './interceptors/response.formatter.interceptor.js';
import { validationExceptionFactory } from './utils/validation.exception.factory.js';

async function bootstrap() {
    // En modo debug se muestran logs más detallados.
    const app = await NestFactory.create(AppModule, {
        logger: process.env.DEBUG === 'true' ? ['verbose'] : ['log'],
    });
    const configService = app.get(ConfigService);
    const port = configService.get('port');

    // Permite cuerpos JSON y formularios de hasta 50 MB.
    app.use(json({ limit: '50mb' }));
    app.use(urlencoded({ limit: '50mb', extended: true }));

    // Todas las rutas quedan bajo /time_tracker (o el valor de SERVICE_NAME).
    app.setGlobalPrefix(configService.get<string>('serviceName') ?? 'time_tracker');
    // Unifica el formato de errores HTTP.
    app.useGlobalFilters(new HttpExceptionFilter(configService));
    // Envuelve las respuestas exitosas en { success, status, error, data }.
    app.useGlobalInterceptors(new ResponseFormatInterceptor(app.get(Reflector)));
    // Valida y transforma los DTO de entrada; descarta propiedades no declaradas.
    app.useGlobalPipes(
        new ValidationPipe({
            transform: true,
            whitelist: true,
            exceptionFactory: validationExceptionFactory,
        }),
    );
    app.enableVersioning({
        type: VersioningType.URI,
    });
    // El frontend corre en otro origen (Vite), por eso se habilita CORS.
    app.enableCors();

    // Documentación interactiva de la API.
    const swaggerConfig = new DocumentBuilder()
        .setTitle('Time Tracker API')
        .setDescription('Documentación de la API de Time Tracker')
        .setVersion('1.0.0')
        .addBearerAuth({
            type: 'http',
            description: 'Bearer token generado al iniciar sesión',
        });

    if (configService.get('environment') === 'development') {
        swaggerConfig.addServer(`http://localhost:${port}/`, 'Servidor local');
    }

    const documentFactory = () => SwaggerModule.createDocument(app, swaggerConfig.build());
    SwaggerModule.setup(`${configService.get<string>('serviceName')}/documentation`, app, documentFactory);

    await app.listen(port);
}
await bootstrap();
